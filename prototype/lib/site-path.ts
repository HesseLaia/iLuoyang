/** Next Link handles basePath itself; native images and browser redirects do not. */
export function withBasePath(path: string, basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''): string {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  const base = basePath.replace(/\/+$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
