import type { Token, Tokens } from 'marked'
import { Lexer } from 'marked'

export type MarkdownNodeType = 'blockquote' | 'code' | 'em' | 'heading' | 'hr' | 'image' | 'link' | 'list' | 'list-item' | 'paragraph' | 'strong' | 'text'

export interface MarkdownNode {
  type: MarkdownNodeType
  text?: string
  depth?: number
  ordered?: boolean
  href?: string
  title?: string
  language?: string
  children?: MarkdownNode[]
}

function safeUrl(value?: string): string | undefined {
  if (!value)
    return undefined

  const trimmed = value.trim()
  return /^(?:https?:\/\/|mailto:)/i.test(trimmed) ? trimmed : undefined
}

function inline(tokens: Token[] = []): MarkdownNode[] {
  return tokens.flatMap((token): MarkdownNode[] => {
    switch (token.type) {
      case 'strong':
      case 'em': {
        return [{ type: token.type, text: token.text, children: inline(token.tokens) }]
      }
      case 'del': {
        return [{ type: 'text', text: token.text, children: inline(token.tokens) }]
      }
      case 'link': {
        return [{ type: 'link', href: safeUrl(token.href), title: token.title ?? undefined, children: inline(token.tokens) }]
      }
      case 'image': {
        return [{ type: 'image', href: safeUrl(token.href), text: token.text, title: token.title ?? undefined }]
      }
      case 'br': {
        return [{ type: 'text', text: '\n' }]
      }
      case 'codespan': {
        return [{ type: 'code', text: token.text }]
      }
      case 'escape':
      case 'text': {
        return [{ type: 'text', text: token.text }]
      }
      case 'html': {
        // Raw HTML is deliberately visible as inert text; it is never interpreted.
        return [{ type: 'text', text: token.raw }]
      }
      default: {
        return token.raw ? [{ type: 'text', text: token.raw }] : []
      }
    }
  })
}

function paragraph(tokens: Token[] = []): MarkdownNode[] {
  const nodes = inline(tokens)
  const result: MarkdownNode[] = []
  let pending: MarkdownNode[] = []
  const flush = () => {
    if (pending.length > 0)
      result.push({ type: 'paragraph', children: pending })
    pending = []
  }

  for (const node of nodes) {
    if (node.type === 'image') {
      flush()
      result.push(node)
    }
    else {
      pending.push(node)
    }
  }
  flush()
  return result
}

function blocks(tokens: Token[] = []): MarkdownNode[] {
  return tokens.flatMap((token): MarkdownNode[] => {
    switch (token.type) {
      case 'heading': {
        return [{ type: 'heading', depth: token.depth, children: inline(token.tokens) }]
      }
      case 'paragraph': {
        return paragraph(token.tokens)
      }
      case 'text': {
        return token.tokens ? paragraph(token.tokens) : [{ type: 'paragraph', children: [{ type: 'text', text: token.text }] }]
      }
      case 'blockquote': {
        return [{ type: 'blockquote', children: blocks(token.tokens) }]
      }
      case 'code': {
        return [{ type: 'code', text: token.text, language: token.lang }]
      }
      case 'hr': {
        return [{ type: 'hr' }]
      }
      case 'list': {
        return [{
          type: 'list',
          ordered: token.ordered,
          children: token.items.map((item: Tokens.ListItem) => ({
            type: 'list-item',
            children: blocks(item.tokens),
          })),
        }]
      }
      case 'html': {
        return [{ type: 'paragraph', children: [{ type: 'text', text: token.raw }] }]
      }
      case 'space': {
        return []
      }
      default: {
        return token.raw ? [{ type: 'paragraph', children: [{ type: 'text', text: token.raw }] }] : []
      }
    }
  })
}

export function parseMarkdown(markdown?: string): MarkdownNode[] {
  return markdown ? blocks(Lexer.lex(markdown)) : []
}

export { safeUrl as safeMarkdownUrl }
