import { parseContentWithCitations } from '../lib/citations'
import CitationWithTooltip from './CitationWithTooltip'

export default function ContentWithCitations({ content, bibliography }) {
  if (!bibliography || bibliography.length === 0) {
    return <span>{content}</span>
  }

  const segments = parseContentWithCitations(content, bibliography)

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
