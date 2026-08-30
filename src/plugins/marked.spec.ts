import { describe, expect, it } from 'vitest'
import { parseMarkdown, safeMarkdownUrl } from './marked'

describe('safe Lynx markdown model', () => {
  it('parses the supported block and inline subset without producing HTML', () => {
    const nodes = parseMarkdown('# Title\n\nA **bold** [link](https://example.com).\n\n- one\n- two\n\n> quote\n\n```ts\nconst ok = true\n```')

    expect(nodes.map(node => node.type)).toEqual(['heading', 'paragraph', 'list', 'blockquote', 'code'])
    expect(JSON.stringify(nodes)).not.toContain('<h1>')
    expect(nodes[1]?.children?.some(node => node.type === 'strong')).toBe(true)
    expect(nodes[1]?.children?.some(node => node.type === 'link' && node.href === 'https://example.com')).toBe(true)
  })

  it('keeps raw HTML inert and rejects executable URLs', () => {
    const nodes = parseMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1))')

    expect(JSON.stringify(nodes)).toContain('<script>')
    expect(JSON.stringify(nodes)).not.toContain('javascript:')
    expect(safeMarkdownUrl('data:text/html,boom')).toBeUndefined()
    expect(safeMarkdownUrl('https://example.com/image.png')).toBe('https://example.com/image.png')
  })

  it('promotes safe inline images to Lynx image nodes', () => {
    const nodes = parseMarkdown('before ![cat](https://example.com/cat.png) after')

    expect(nodes.map(node => node.type)).toEqual(['paragraph', 'image', 'paragraph'])
    expect(nodes[1]).toMatchObject({ type: 'image', text: 'cat', href: 'https://example.com/cat.png' })
  })

  it('supports ordered lists, horizontal rules, emphasis, and inline code', () => {
    const nodes = parseMarkdown('1. *first*\n2. `second`\n\n---')

    expect(nodes.map(node => node.type)).toEqual(['list', 'hr'])
    expect(nodes[0]).toMatchObject({ type: 'list', ordered: true })
    expect(nodes[0]?.children?.[0]?.children?.[0]?.children?.[0]?.type).toBe('em')
    expect(nodes[0]?.children?.[1]?.children?.[0]?.children?.[0]).toMatchObject({ type: 'code', text: 'second' })
  })

  it('does not require modern regular-expression syntax', () => {
    const implementation = parseMarkdown.toString()

    expect(implementation).not.toContain(String.raw`\p{`)
    expect(implementation).not.toContain('(?<=')
    expect(implementation).not.toContain('(?<!')
    expect(implementation).not.toContain(String.raw`\k<`)
  })
})
