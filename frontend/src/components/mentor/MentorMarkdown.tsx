import type { ReactNode } from 'react'

interface MentorMarkdownProps {
  content: string
}

/**
 * Pure React JSX Markdown renderer for AI Faculty Mentor replies.
 *
 * Security invariants:
 * - Never uses ``dangerouslySetInnerHTML``.
 * - Never parses raw HTML tags; text like ``<script>`` renders safely as literal text.
 * - Supports headings, bold, italic, inline code, fenced code blocks,
 *   unordered/ordered lists, blockquotes, horizontal rules, and paragraphs.
 */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  // Match inline code first (highest precedence), then bold (** or __), then italic (* or _).
  const pattern =
    /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|(?<!\w)_[^_\n]+_(?!\w))/g

  let lastIndex = 0
  let match: RegExpExecArray | null
  let tokenIndex = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    const key = `${keyPrefix}-${tokenIndex++}`

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[0.88em] text-navy-900"
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key} className="font-semibold text-navy-900">
          {renderInline(token.slice(2, -2), key)}
        </strong>,
      )
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key)}
        </em>,
      )
    } else {
      nodes.push(token)
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

export function MentorMarkdown({ content }: MentorMarkdownProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let blockKey = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    // Skip blank separator lines
    if (!trimmed) {
      i += 1
      continue
    }

    // Fenced code block: ```lang ... ```
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      if (i < lines.length) i += 1 // consume closing fence
      const key = `code-${blockKey++}`
      blocks.push(
        <pre
          key={key}
          className="my-2 overflow-x-auto rounded-lg bg-navy-900 px-3.5 py-2.5 text-xs leading-relaxed text-slate-100"
        >
          <code data-language={lang || undefined} className="font-mono">
            {codeLines.join('\n')}
          </code>
        </pre>,
      )
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${blockKey++}`} className="my-2.5 border-slate-200" />)
      i += 1
      continue
    }

    // Headings (# .. ######)
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed)
    if (headingMatch) {
      const level = headingMatch[1].length
      const headingText = headingMatch[2].trim()
      const key = `h-${blockKey++}`
      const className =
        level <= 2
          ? 'mt-3 mb-1.5 text-sm font-bold text-navy-900 first:mt-0'
          : 'mt-2.5 mb-1 text-[13px] font-bold text-navy-900 first:mt-0'
      blocks.push(
        <h4 key={key} className={className}>
          {renderInline(headingText, key)}
        </h4>,
      )
      i += 1
      continue
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      const key = `bq-${blockKey++}`
      blocks.push(
        <blockquote
          key={key}
          className="my-2 border-l-3 border-royal-300 bg-white/70 px-3 py-1.5 text-slate-700"
        >
          {quoteLines.map((ql, idx) => (
            <p key={`${key}-${idx}`} className={idx > 0 ? 'mt-1' : ''}>
              {renderInline(ql, `${key}-${idx}`)}
            </p>
          ))}
        </blockquote>,
      )
      continue
    }

    // Unordered list (- item or * item)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i += 1
      }
      const key = `ul-${blockKey++}`
      blocks.push(
        <ul key={key} className="my-1.5 list-disc space-y-1 pl-5 text-slate-800">
          {items.map((item, idx) => (
            <li key={`${key}-${idx}`}>{renderInline(item, `${key}-${idx}`)}</li>
          ))}
        </ul>,
      )
      continue
    }

    // Ordered list (1. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i += 1
      }
      const key = `ol-${blockKey++}`
      blocks.push(
        <ol key={key} className="my-1.5 list-decimal space-y-1 pl-5 text-slate-800">
          {items.map((item, idx) => (
            <li key={`${key}-${idx}`}>{renderInline(item, `${key}-${idx}`)}</li>
          ))}
        </ol>,
      )
      continue
    }

    // Regular paragraph (group consecutive plain text lines)
    const paraLines: string[] = []
    while (i < lines.length) {
      const current = lines[i].trim()
      if (
        !current ||
        current.startsWith('```') ||
        current.startsWith('>') ||
        /^(#{1,6})\s+/.test(current) ||
        /^[-*]\s+/.test(current) ||
        /^\d+\.\s+/.test(current) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(current)
      ) {
        break
      }
      paraLines.push(lines[i].trim())
      i += 1
    }
    const key = `p-${blockKey++}`
    blocks.push(
      <p key={key} className="my-1.5 first:mt-0 last:mb-0">
        {paraLines.map((pl, idx) => (
          <span key={`${key}-${idx}`}>
            {idx > 0 && <br />}
            {renderInline(pl, `${key}-${idx}`)}
          </span>
        ))}
      </p>,
    )
  }

  return <div className="space-y-1 break-words">{blocks}</div>
}
