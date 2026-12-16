/** @type {import('next').NextConfig} */
if (process.env.NODE_ENV === 'development') {
  try {
    const { initOpenNextCloudflareForDev } = require('@opennextjs/cloudflare');
    initOpenNextCloudflareForDev();
  } catch {
    // The adapter is optional for local Node.js development.
  }
}

const isDev = process.env.NODE_ENV === 'development';

// Tashqi skriptlar uchun ruxsatlar har bir vositaning rasmiy CSP qo'llanmasidan
// olingan. Biror domen tushib qolsa, brauzer skriptni jimgina bloklaydi —
// Google Ads konversiyasi va Clarity aynan shunday o'chib qolgan edi.
const cspDirectives = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-inline'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    // GTM, GA4, Google Ads, Preferred Sources
    'https://*.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://www.googleadservices.com',
    'https://googleads.g.doubleclick.net',
    'https://pagead2.googlesyndication.com',
    'https://www.google.com',
    'https://news.google.com',
    // Meta Pixel
    'https://connect.facebook.net',
    // Yandex Metrika
    'https://mc.yandex.ru',
    'https://yastatic.net',
    // Hotjar
    'https://*.hotjar.com',
    // Microsoft Clarity
    'https://*.clarity.ms',
    'https://c.bing.com',
    // Amplitude
    'https://cdn.amplitude.com',
    // Cloudflare Turnstile
    'https://challenges.cloudflare.com',
    // Oisha callback vidjeti va call tracking
    'https://oisha.jonbranding.uz',
  ],
  'style-src': [
    "'self'",
    "'unsafe-inline'",
    'https://api.fontshare.com',
    'https://fonts.googleapis.com',
    'https://*.hotjar.com',
  ],
  'font-src': [
    "'self'",
    'data:',
    'https://api.fontshare.com',
    'https://fonts.gstatic.com',
    'https://*.hotjar.com',
  ],
  'img-src': [
    "'self'",
    'data:',
    'blob:',
    'https://cdn.sanity.io',
    'https://cdn.prod.website-files.com',
    'https://images.unsplash.com',
    'https://*.google-analytics.com',
    'https://*.googletagmanager.com',
    'https://googleads.g.doubleclick.net',
    'https://www.googleadservices.com',
    'https://pagead2.googlesyndication.com',
    'https://www.google.com',
    'https://www.google.co.uz',
    'https://news.google.com',
    'https://www.facebook.com',
    'https://mc.yandex.ru',
    'https://mc.yandex.com',
    'https://*.hotjar.com',
    'https://*.clarity.ms',
    'https://c.bing.com',
    // Google Ads konversiya pikseli (ad.doubleclick.net va boshqa subdomenlar)
    'https://ad.doubleclick.net',
    'https://*.doubleclick.net',
  ],
  'connect-src': [
    "'self'",
    ...(isDev ? ['ws://localhost:*', 'ws://127.0.0.1:*'] : []),
    'https://cdn.sanity.io',
    'https://h6ymmj0v.api.sanity.io',
    'https://*.google-analytics.com',
    'https://analytics.google.com',
    'https://*.analytics.google.com',
    'https://*.googletagmanager.com',
    'https://googleads.g.doubleclick.net',
    'https://www.googleadservices.com',
    'https://pagead2.googlesyndication.com',
    'https://www.google.com',
    'https://news.google.com',
    'https://www.facebook.com',
    'https://mc.yandex.ru',
    'https://mc.yandex.com',
    'https://*.hotjar.com',
    'https://*.hotjar.io',
    'wss://*.hotjar.com',
    'https://*.clarity.ms',
    'https://c.bing.com',
    'https://api.amplitude.com',
    'https://api2.amplitude.com',
    ...(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.startsWith('phc_') ? ['https://us.i.posthog.com'] : []),
    // Oisha: /api/call-tracking/config va callback so'rovi
    'https://oisha.jonbranding.uz',
    // Google Ads konversiya pikseli (ad.doubleclick.net va boshqa subdomenlar)
    'https://ad.doubleclick.net',
    'https://*.doubleclick.net',
  ],
  'media-src': [
    "'self'",
    'https://cdn.sanity.io',
    'https://player.vimeo.com',
    'https://*.vimeocdn.com',
    'blob:',
  ],
  'frame-src': [
    "'self'",
    'https://player.vimeo.com',
    'https://www.google.com',
    'https://news.google.com',
    'https://challenges.cloudflare.com',
    // /jamoa ichki sahifasidagi Airtable moliya formasi.
    'https://airtable.com',
    'https://td.doubleclick.net',
    'https://*.googletagmanager.com',
    'https://mc.yandex.ru',
    'https://mc.yandex.com',
    'https://*.hotjar.com',
    'blob:',
  ],
  'worker-src': ["'self'", 'blob:'],
  'object-src': ["'none'"],
  'script-src-attr': ["'none'"],
  'base-uri': ["'none'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'self'"],
  'manifest-src': ["'self'"],
};

const contentSecurityPolicy = [
  ...Object.entries(cspDirectives).map(([directive, sources]) => `${directive} ${sources.join(' ')}`),
  ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig = {
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: false,
  },
  output: 'standalone',
  // Cloudflare resolves workerd exports after Next's Node.js dependency trace.
  // Preserve the web transport files as well as the Node entry points.
  outputFileTracingIncludes: {
    '/*': ['node_modules/@libsql/**/*'],
  },
  allowedDevOrigins: ['127.0.0.1', 'localhost', '*.run.app', '*.google.com'],
  async redirects() {
    return [
      // Narxlar sahifasi `/narxlar` da. `/tariflar` bir muddat uni ko'rsatgan,
      // shuning uchun eski manzil haqiqiy sahifaga yo'naltiriladi.
      { source: '/tariflar', destination: '/narxlar', permanent: true },
      { source: '/:lang(ru|en|zh)/tariflar', destination: '/:lang/narxlar', permanent: true },
      // Eski slaydli taqdimot `/credentials` bilan almashtirildi.
      { source: '/presentation', destination: '/credentials', permanent: true },
      // Menejerlar uchun kalkulyator (raqamlar formasiz ochiq): jonbranding.uz/menejer.
      { source: '/:uz(uz)?/menejer', destination: '/patent-menejer', permanent: false },
      { source: '/:lang(ru|en|zh)/menejer', destination: '/:lang/patent-menejer', permanent: false },
      // Patent kalkulyatoriga qisqa manzillar (reklama, Telegram, QR uchun).
      { source: '/:uz(uz)?/:slug(patent-kalkulyator|kalkulyator|calculator)', destination: '/xizmatlar/patent-kalkulyatori', permanent: true },
      { source: '/:lang(ru|en|zh)/:slug(patent-kalkulyator|kalkulyator|calculator)', destination: '/:lang/xizmatlar/patent-kalkulyatori', permanent: true },
      { source: '/:uz(uz)?/patent-narxi-hisoblagich', destination: '/xizmatlar/patent-kalkulyatori', permanent: true },
      { source: '/:lang(ru|en|zh)/patent-narxi-hisoblagich', destination: '/:lang/xizmatlar/patent-kalkulyatori', permanent: true },
      { source: '/:lang(ru|en|zh)/presentation', destination: '/:lang/credentials', permanent: true },
      // Brand Strategy xizmati `/brand-strategy` ga birlashtirildi. Yagona joy shu
      // (proxy'dan oldin ishlaydi); til prefiksi saqlanadi.
      { source: '/:uz(uz)?/xizmatlar/:old(brand-strategiyasi|brand-strategy)', destination: '/brand-strategy', permanent: true },
      { source: '/:lang(ru|en|zh)/xizmatlar/:old(brand-strategiyasi|brand-strategy)', destination: '/:lang/brand-strategy', permanent: true },
      // CMS'dagi takror keyslar asosiysiga birlashtirildi (src/lib/portfolio-corrections.ts).
      ...Object.entries({
        'yasira-gozallik-va-tozalik': 'yasira',
        'sarmilk-brend-identikasini-yaratish': 'sarmilk',
        'feel-it-sat-uchun-logo': 'feel-it',
        'savod-rebrending-keys': 'savod',
      }).flatMap(([old, slug]) => [
        { source: `/:uz(uz)?/portfolio/${old}`, destination: `/portfolio/${slug}`, permanent: true },
        { source: `/:lang(ru|en|zh)/portfolio/${old}`, destination: `/:lang/portfolio/${slug}`, permanent: true },
      ]),
    ];
  },
  async rewrites() {
    return {
      // Ichki jamoa sahifasi — mustaqil HTML (public/jamoa.html), sayt
      // shablonisiz. Menyu/footer/sitemap'ga qo'shilmaydi.
      beforeFiles: [{ source: '/jamoa', destination: '/jamoa.html' }],
    };
  },
  experimental: {
    cpus: 1,
  },
  turbopack: {
    root: __dirname,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'hls.js': require.resolve('hls.js'),
    };
    return config;
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.prod.website-files.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '0'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), browsing-topics=()'
          },
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
        ],
      },
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              source: '/images/(.*)',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=86400, stale-while-revalidate=604800',
                },
              ],
            },
          ]
        : []),
    ];
  },
};

module.exports = nextConfig;
