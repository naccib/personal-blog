// Adds loading/decoding attributes to images in rendered HTML.
// The first image in the document is eager (usually the cover); the rest are lazy.
// Handles both markdown images (rehype `element`) and raw JSX <img> in MDX
// (`mdxJsxFlowElement` / `mdxJsxTextElement`).
export function rehypeImages() {
  return (tree) => {
    let seen = 0
    const setAttr = (props, key, value) => {
      if (key in props) return
      props[key] = value
    }
    const walk = (node) => {
      if (!node || typeof node !== 'object') return
      const isHtmlImg = node.type === 'element' && node.tagName === 'img'
      const isJsxImg = (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.name === 'img'
      if (isHtmlImg) {
        const props = node.properties || (node.properties = {})
        if (seen === 0) {
          setAttr(props, 'fetchpriority', 'high')
          setAttr(props, 'decoding', 'async')
        } else {
          setAttr(props, 'loading', 'lazy')
          setAttr(props, 'decoding', 'async')
        }
        seen += 1
      } else if (isJsxImg) {
        const attrs = node.attributes || (node.attributes = [])
        const has = (name) => attrs.some((a) => a.name === name)
        const add = (name, value) => {
          if (!has(name)) attrs.push({ type: 'mdxJsxAttribute', name, value })
        }
        if (seen === 0) {
          add('fetchpriority', 'high')
          add('decoding', 'async')
        } else {
          add('loading', 'lazy')
          add('decoding', 'async')
        }
        seen += 1
      }
      if (Array.isArray(node.children)) for (const child of node.children) walk(child)
    }
    walk(tree)
  }
}
