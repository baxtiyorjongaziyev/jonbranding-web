import nextVitals from "eslint-config-next/core-web-vitals";

const strippedPlugins = new WeakMap();

const stripPluginConfigs = (plugin) => {
  if (!plugin || typeof plugin !== "object" || !("configs" in plugin)) {
    return plugin;
  }

  if (strippedPlugins.has(plugin)) {
    return strippedPlugins.get(plugin);
  }

  const { configs, ...serializablePlugin } = plugin;
  strippedPlugins.set(plugin, serializablePlugin);
  return serializablePlugin;
};

const makeSerializableConfig = (entry) => {
  if (!entry.plugins) {
    return entry;
  }

  return {
    ...entry,
    plugins: Object.fromEntries(
      Object.entries(entry.plugins).map(([name, plugin]) => [
        name,
        stripPluginConfigs(plugin),
      ]),
    ),
  };
};

const config = [
  {
    ignores: [
      ".next/**",
      "archive/**",
      ".netlify/**",
      ".open-next/**",
      ".wrangler/**",
      "node_modules/**",
      "out/**",
      "dist/**",
      "coverage/**",
      ".claude/worktrees/**",
      "opencode_app/**",
      "graphify-out/**",
      "services/case-reels/**",
      "DESIGN_AUDIT/**",
      "widget-eng-muhim/**",
      "opencode_app/**",
    ],
  },
  ...nextVitals.map(makeSerializableConfig),
  {
    rules: {
      "react/no-unescaped-entities": "off",
      "@next/next/no-img-element": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
    },
  },
  // Dizayn almashsa ham kontent Sanity'dan keladi: sahifa va komponent repo'dagi
  // zaxira ro'yxatni bevosita olmaydi. Pastdagi fayllarda u faqat zaxira.
  {
    files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    ignores: [
      "**/*.test.{ts,tsx}",
      "src/app/\\[lang\\]/portfolio/\\[slug\\]/page.tsx",
      "src/components/atelier/at-quotes.tsx",
      "src/components/sections/client-logos.tsx",
      "src/components/sections/testimonials.tsx",
    ],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          ["**/lib/static-data", ["staticBrands", "staticTestimonials", "staticTestimonialsRu", "staticTestimonialsEn", "staticTestimonialsZh", "projects"]],
          ["**/lib/team", ["FOUNDER", "TEAM"]],
          ["**/lib/patent-certificates", ["PATENT_CERTIFICATES"]],
          ["**/lib/portfolio-fallbacks", ["FALLBACK_PORTFOLIO", "getPortfolioFallback"]],
          ["**/lib/comparison-fallbacks", ["FALLBACK_COMPARISONS"]],
        ].map(([source, importNames]) => ({
          group: [source],
          importNames,
          message: "Bu repo'dagi zaxira. Ma'lumotni src/lib/data/ orqali Sanity'dan oling (AGENTS.md, 12-qoida).",
        })),
      }],
    },
  },
];

export default config;
