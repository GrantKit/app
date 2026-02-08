import { useState, useRef } from 'react'

export default function CitationWithTooltip({ value, entries }) {
  const [showTooltip, setShowTooltip] = useState(false)
  const timeoutRef = useRef(null)

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setShowTooltip(true)
  }

  const handleMouseLeave = () => {
    // Small delay to allow moving to tooltip
    timeoutRef.current = setTimeout(() => setShowTooltip(false), 150)
  }

  if (!entries || entries.length === 0) {
    return <span className="text-warning-600">{value}</span>
  }

  return (
    <span
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span className="text-electric-600 hover:text-electric-700 cursor-help underline decoration-dotted underline-offset-2">
        {value}
      </span>
      {showTooltip && (
        <div
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-1 w-80 max-w-[90vw]"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="bg-secondary-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg">
            {entries.map((entry, idx) => (
              <div key={entry.citation_key} className={idx > 0 ? 'mt-2 pt-2 border-t border-secondary-700' : ''}>
                <div className="font-medium text-electric-300">{entry.title}</div>
                <div className="text-secondary-300 mt-1">
                  {entry.authors?.join(', ')} ({entry.year || 'n.d.'})
                </div>
                {entry.journal && (
                  <div className="text-secondary-400 italic">{entry.journal}</div>
                )}
                {entry.url && (
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electric-400 hover:text-electric-300 text-[10px] block mt-1 truncate"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {entry.url}
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
            <div className="border-8 border-transparent border-t-secondary-900" />
          </div>
        </div>
      )}
    </span>
  )
}
