import { defineMiddleware } from 'astro:middleware';

/**
 * LOCAL PREVIEW ONLY: outlines any "[Placeholder text]" so unwritten copy is easy
 * to spot. Does nothing in the production build.
 */
export const onRequest = defineMiddleware(async (_ctx, next) => {
  const res = await next();
  if (!import.meta.env.DEV || !res.headers.get('content-type')?.includes('text/html')) return res;
  const html = await res.text();
  const marked = html.replace(/>([^<]*)</g, (m, text: string) =>
    text.includes('[') ? '>' + text.replace(/\[[A-Z][^\[\]\n]{1,140}\]/g, '<mark class="ph">$&</mark>') + '<' : m,
  );
  return new Response(marked, { status: res.status, headers: res.headers });
});
