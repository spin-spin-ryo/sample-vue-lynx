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

function closingDelimiter(source: string, start: number, delimiter: string): number {
  let cursor = start
  while (cursor < source.length) {
    const found = source.indexOf(delimiter, cursor)
    if (found === -1)
      return -1
    if (found === 0 || source.charAt(found - 1) !== '\\')
      return found
    cursor = found + delimiter.length
  }
  return -1
}

function destinationEnd(source: string, start: number): number {
  let depth = 0
  for (let index = start; index < source.length; index += 1) {
    const character = source.charAt(index)
    if (character === '\\') {
      index += 1
    }
    else if (character === '(') {
      depth += 1
    }
    else if (character === ')') {
      if (depth === 0)
        return index
      depth -= 1
    }
  }
  return -1
}

function destination(value: string): { href?: string, title?: string } {
  const trimmed = value.trim()
  const match = /^(\S+)(?:\s+["'](.*)["'])?$/.exec(trimmed)
  return { href: safeUrl(match?.[1] ?? trimmed), title: match?.[2] }
}

function inline(source: string): MarkdownNode[] {
  const nodes: MarkdownNode[] = []
  let text = ''
  const flush = () => {
    if (text)
      nodes.push({ type: 'text', text })
    text = ''
  }

  for (let index = 0; index < source.length;) {
    if (source.charAt(index) === '\\' && index + 1 < source.length) {
      text += source.charAt(index + 1)
      index += 2
      continue
    }
    const image = source.slice(index, index + 2) === '!['
    const link = source.charAt(index) === '['
    if (image || link) {
      const labelStart = index + (image ? 2 : 1)
      const labelEnd = closingDelimiter(source, labelStart, ']')
      if (labelEnd >= 0 && source.charAt(labelEnd + 1) === '(') {
        const end = destinationEnd(source, labelEnd + 2)
        if (end >= 0) {
          flush()
          const label = source.slice(labelStart, labelEnd)
          const target = destination(source.slice(labelEnd + 2, end))
          nodes.push(image
            ? { type: 'image', text: label, ...target }
            : { type: 'link', children: inline(label), ...target })
          index = end + 1
          continue
        }
      }
    }
    const delimiter = source.slice(index, index + 2) === '**' || source.slice(index, index + 2) === '__'
      ? source.slice(index, index + 2)
      : (source.charAt(index) === '*' || source.charAt(index) === '_'
          ? source.charAt(index)
          : '')
    if (delimiter) {
      const end = closingDelimiter(source, index + delimiter.length, delimiter)
      if (end > index + delimiter.length) {
        flush()
        const content = source.slice(index + delimiter.length, end)
        nodes.push({ type: delimiter.length === 2 ? 'strong' : 'em', text: content, children: inline(content) })
        index = end + delimiter.length
        continue
      }
    }
    if (source.charAt(index) === '`') {
      const end = closingDelimiter(source, index + 1, '`')
      if (end > index + 1) {
        flush()
        nodes.push({ type: 'code', text: source.slice(index + 1, end) })
        index = end + 1
        continue
      }
    }
    text += source.charAt(index)
    index += 1
  }
  flush()
  return nodes
}

function paragraphs(source: string): MarkdownNode[] {
  const result: MarkdownNode[] = []
  let pending: MarkdownNode[] = []
  const flush = () => {
    if (pending.length)
      result.push({ type: 'paragraph', children: pending })
    pending = []
  }
  for (const node of inline(source)) {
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

function listMarker(line: string): { ordered: boolean, content: string } | undefined {
  const trimmed = line.trimStart()
  const first = trimmed.charAt(0)
  if ((first === '-' || first === '+' || first === '*') && /\s/.test(trimmed.charAt(1)))
    return { ordered: false, content: trimmed.slice(2).trimStart() }
  let index = 0
  while (/\d/.test(trimmed.charAt(index)))
    index += 1
  if (index > 0 && (trimmed.charAt(index) === '.' || trimmed.charAt(index) === ')') && /\s/.test(trimmed.charAt(index + 1)))
    return { ordered: true, content: trimmed.slice(index + 2).trimStart() }
  return undefined
}

function headingMarker(line: string): { depth: number, content: string } | undefined {
  const trimmed = line.trimStart()
  let depth = 0
  while (depth < 6 && trimmed.charAt(depth) === '#')
    depth += 1
  return depth > 0 && /\s/.test(trimmed.charAt(depth))
    ? { depth, content: trimmed.slice(depth + 1).trimStart() }
    : undefined
}

function isHorizontalRule(line: string): boolean {
  const compact = line.replace(/\s/g, '')
  if (compact.length < 3)
    return false
  const marker = compact.charAt(0)
  return (marker === '*' || marker === '-' || marker === '_') && compact.split(marker).join('') === ''
}

function blocks(source: string): MarkdownNode[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const result: MarkdownNode[] = []
  for (let index = 0; index < lines.length;) {
    const line = lines[index]
    if (!line.trim()) {
      index += 1
      continue
    }
    if (/^\s*```/.test(line)) {
      const language = line.replace(/^\s*```\s*/, '').trim() || undefined
      const code: string[] = []
      index += 1
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        code.push(lines[index])
        index += 1
      }
      if (index < lines.length)
        index += 1
      result.push({ type: 'code', text: code.join('\n'), language })
      continue
    }
    const heading = headingMarker(line)
    if (heading) {
      result.push({ type: 'heading', depth: heading.depth, children: inline(heading.content) })
      index += 1
      continue
    }
    if (isHorizontalRule(line)) {
      result.push({ type: 'hr' })
      index += 1
      continue
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = []
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quote.push(lines[index].replace(/^\s*>\s?/, ''))
        index += 1
      }
      result.push({ type: 'blockquote', children: blocks(quote.join('\n')) })
      continue
    }
    const marker = listMarker(line)
    if (marker) {
      const items: MarkdownNode[] = []
      while (index < lines.length) {
        const current = listMarker(lines[index])
        if (!current || current.ordered !== marker.ordered)
          break
        items.push({ type: 'list-item', children: blocks(current.content) })
        index += 1
      }
      result.push({ type: 'list', ordered: marker.ordered, children: items })
      continue
    }
    const paragraph: string[] = [line]
    index += 1
    while (index < lines.length && lines[index].trim()) {
      if (headingMarker(lines[index]) || /^\s*```/.test(lines[index]) || /^\s*>/.test(lines[index]) || listMarker(lines[index]))
        break
      paragraph.push(lines[index])
      index += 1
    }
    result.push(...paragraphs(paragraph.join('\n')))
  }
  return result
}

export function parseMarkdown(markdown?: string): MarkdownNode[] {
  return markdown ? blocks(markdown) : []
}

export { safeUrl as safeMarkdownUrl }
