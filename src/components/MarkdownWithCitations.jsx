import ReactMarkdown from 'react-markdown'
import { parseContentWithCitations } from '../lib/citations'
import CitationWithTooltip from './CitationWithTooltip'

export default function MarkdownWithCitations({ content, bibliography }) {
  if (!content) {
    return <span className="text-secondary-400 italic">No content yet. Click Edit to add your response.</span>
  }

  if (!bibliography || bibliography.length === 0) {
    return <ReactMarkdown>{content}</ReactMarkdown>
  }

  const TextWithCitations = ({ children }) => {
    if (typeof children !== 'string') {
      return children
    }

    const segments = parseContentWithCitations(children, bibliography)

    return (
      <>
        {segments.map((segment, idx) => {
          if (segment.type === 'text') {
            return <span key={idx}>{segment.value}</span>
          }
          return (
            <CitationWithTooltip
              key={idx}
              value={segment.value}
              entries={segment.entries}
            />
          )
        })}
      </>
    )
  }

  const components = {
    p: ({ children }) => <p><TextWithCitations>{children}</TextWithCitations></p>,
    li: ({ children }) => <li><TextWithCitations>{children}</TextWithCitations></li>,
    td: ({ children }) => <td><TextWithCitations>{children}</TextWithCitations></td>,
    th: ({ children }) => <th><TextWithCitations>{children}</TextWithCitations></th>,
  }

  return <ReactMarkdown components={components}>{content}</ReactMarkdown>
}
