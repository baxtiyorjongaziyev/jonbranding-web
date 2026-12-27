// Each resource query isolates a projection from routes importing whole dictionaries.
// Webpack and Vite resolve the same JSON file. There is no separate copy to refresh.
declare module '@/locales/uz.json?client-*' {
  const dictionary: typeof import('@/locales/uz.json');
  export default dictionary;
}
declare module '@/locales/ru.json?client-*' {
  const dictionary: typeof import('@/locales/ru.json');
  export default dictionary;
}
declare module '@/locales/en.json?client-*' {
  const dictionary: typeof import('@/locales/en.json');
  export default dictionary;
}
declare module '@/locales/zh.json?client-*' {
  const dictionary: typeof import('@/locales/zh.json');
  export default dictionary;
}
