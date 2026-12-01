// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { rehypeBasePath, rehypeTableScroll } from './src/lib/rehype-base-path.mjs';

/*
 * SITE_URL and BASE_PATH are filled in automatically by the GitHub Pages
 * workflow (.github/workflows/deploy.yml):
 *   - default address:  SITE_URL=https://<owner>.github.io  BASE_PATH=/<repo>
 *   - custom domain:    SITE_URL=https://yourclub.com        BASE_PATH=/
 * Locally they default to the root of localhost. You should not need to edit this file.
 */
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  markdown: {
    processor: unified({ rehypePlugins: [[rehypeBasePath, { base }], rehypeTableScroll] }),
  },
});
