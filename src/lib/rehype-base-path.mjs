/**
 * Lets officers write site-relative links like "/fellowship/" inside Markdown.
 * The repository subpath (e.g. "/auaipc-website") is added automatically, so the
 * same link works at the github.io address and on a custom domain.
 */
export function withBase(base, path) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
  const b = (base || '/').replace(/\/+$/, '');
  if (b && (path === b || path.startsWith(b + '/'))) return path;
  return b + path;
}

export function rehypeBasePath({ base = '/' } = {}) {
  const walk = (node) => {
    if (node.type === 'element' && node.properties) {
      for (const attr of ['href', 'src']) {
        if (typeof node.properties[attr] === 'string') {
          node.properties[attr] = withBase(base, node.properties[attr]);
        }
      }
    }
    if (node.children) node.children.forEach(walk);
  };
  return (tree) => walk(tree);
}

/** Wraps Markdown tables so they scroll sideways on phones instead of breaking the layout. */
export function rehypeTableScroll() {
  const walk = (node) => {
    if (!node.children) return;
    node.children.forEach(walk); // recurse first, so new wrappers are never revisited
    node.children = node.children.map((child) =>
      child.type === 'element' && child.tagName === 'table'
        ? { type: 'element', tagName: 'div', properties: { className: ['table-scroll'] }, children: [child] }
        : child,
    );
  };
  return (tree) => walk(tree);
}
