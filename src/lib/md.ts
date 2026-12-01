import { Marked } from 'marked';
import { href } from './site';

/** Renders Markdown typed into copy fields (YAML frontmatter). Site-relative links get the base path. */
const marked = new Marked({
  walkTokens(token) {
    if ((token.type === 'link' || token.type === 'image') && typeof token.href === 'string') token.href = href(token.href);
  },
});

export const md = (s?: string) => (s ? (marked.parse(String(s), { async: false }) as string) : '');
export const mdInline = (s?: string) => (s ? (marked.parseInline(String(s), { async: false }) as string) : '');
