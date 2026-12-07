import { Fragment, type ReactNode } from 'react'

type LexicalNode = {
  type?: string
  text?: string
  format?: number | string
  tag?: string
  listType?: string
  url?: string
  fields?: { url?: string; newTab?: boolean }
  children?: LexicalNode[]
}

function renderText(node: LexicalNode, key: number): ReactNode {
  let content: ReactNode = node.text ?? ''
  const format = typeof node.format === 'number' ? node.format : 0

  if (format & 1) content = <strong className="font-semibold text-ink">{content}</strong>
  if (format & 2) content = <em>{content}</em>
  if (format & 4) content = <s>{content}</s>
  if (format & 8) content = <u>{content}</u>
  if (format & 16) {
    content = <code className="rounded bg-navy-50 px-1 py-0.5 text-[0.9em]">{content}</code>
  }

  return <Fragment key={key}>{content}</Fragment>
}

function renderChildren(children: LexicalNode[] = []): ReactNode {
  return children.map((child, index) => {
    switch (child.type) {
      case 'text':
        return renderText(child, index)
      case 'linebreak':
        return <br key={index} />
      case 'link': {
        const href = child.fields?.url || child.url
        if (!href) return <Fragment key={index}>{renderChildren(child.children)}</Fragment>
        return (
          <a
            key={index}
            href={href}
            target={child.fields?.newTab ? '_blank' : undefined}
            rel={child.fields?.newTab ? 'noopener noreferrer' : undefined}
            className="font-medium text-gold-700 underline decoration-gold-500/40 underline-offset-4 hover:decoration-gold-600"
          >
            {renderChildren(child.children)}
          </a>
        )
      }
      default:
        return <Fragment key={index}>{renderChildren(child.children)}</Fragment>
    }
  })
}

const paragraphClass = 'text-[15px] leading-relaxed text-ink-soft/85'

function renderBlock(node: LexicalNode, key: number): ReactNode {
  switch (node.type) {
    case 'paragraph':
      return (
        <p key={key} className={paragraphClass}>
          {renderChildren(node.children)}
        </p>
      )
    case 'heading': {
      const Tag = (node.tag === 'h1' ? 'h2' : node.tag || 'h2') as 'h2' | 'h3' | 'h4'
      return (
        <Tag key={key} className="pt-2 font-display text-xl text-ink">
          {renderChildren(node.children)}
        </Tag>
      )
    }
    case 'list': {
      const Tag = node.listType === 'number' ? 'ol' : 'ul'
      return (
        <Tag
          key={key}
          className={`space-y-1.5 pl-5 ${node.listType === 'number' ? 'list-decimal' : 'list-disc'}`}
        >
          {renderChildren(node.children)}
        </Tag>
      )
    }
    case 'listitem':
      return (
        <li key={key} className={paragraphClass}>
          {renderChildren(node.children)}
        </li>
      )
    case 'quote':
      return (
        <blockquote
          key={key}
          className="border-l-2 border-gold-500 pl-4 text-[15px] italic leading-relaxed text-ink-soft/85"
        >
          {renderChildren(node.children)}
        </blockquote>
      )
    case 'horizontalrule':
      return <hr key={key} className="border-ink/10" />
    case 'upload':
      return null
    default:
      return node.children?.length ? (
        <p key={key} className={paragraphClass}>
          {renderChildren(node.children)}
        </p>
      ) : null
  }
}

export function RichText({ data, className }: { data?: any; className?: string }) {
  const nodes: LexicalNode[] = data?.root?.children ?? []

  if (nodes.length === 0) return null

  return <div className={className}>{nodes.map((node, index) => renderBlock(node, index))}</div>
}

export function richTextToPlain(data?: any): string {
  const collect = (nodes: LexicalNode[] = []): string =>
    nodes
      .map((node) => {
        if (node.type === 'text') return node.text ?? ''
        if (node.type === 'linebreak') return ' '
        return collect(node.children)
      })
      .join('')

  return collect(data?.root?.children ?? []).replace(/\s+/g, ' ').trim()
}
