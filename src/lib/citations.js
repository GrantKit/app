/**
 * Citation rendering utilities for GrantKit
 *
 * Handles:
 * - Parsing [@key] citation syntax
 * - Rendering as (Author, Year) format
 * - Generating bibliography from used citations
 */

/**
 * Extract display name for inline citation.
 * - "Last, First" format -> use Last
 * - Single word -> use as-is (last name only)
 * - Multiple words without comma -> corporate author, use full name
 * @param {string} author - Author name
 * @returns {string} Display name for citation
 */
function getDisplayName(author) {
  if (!author) return 'Unknown'

  // "Last, First" format -> extract last name
  if (author.includes(',')) {
    return author.split(',')[0].trim()
  }

  // Single word (last name only) or multiple words (corporate author) -> use as-is
  return author.trim()
}

/**
 * Format authors for inline citation (Author, Year) style
 * @param {string[]} authors - Array of author names
 * @param {string} year - Publication year
 * @returns {string} Formatted citation like "(Smith, 2024)" or "(Smith & Jones, 2024)"
 */
export function formatInlineCitation(authors, year) {
  const displayYear = year || 'n.d.'

  if (!authors || authors.length === 0) {
    return `(Unknown, ${displayYear})`
  }

  const firstDisplay = getDisplayName(authors[0])

  if (authors.length === 1) {
    return `(${firstDisplay}, ${displayYear})`
  }

  if (authors.length === 2) {
    const secondDisplay = getDisplayName(authors[1])
    return `(${firstDisplay} & ${secondDisplay}, ${displayYear})`
  }

  return `(${firstDisplay} et al., ${displayYear})`
}

/**
 * Format a bibliography entry for the references section
 * @param {Object} entry - Bibliography entry object
 * @returns {string} Formatted APA-style reference
 */
export function formatBibliographyEntry(entry) {
  if (!entry) return ''

  const { authors, year, title, journal, volume, pages, publisher, institution, url, entry_type } = entry

  // Format authors
  let authorsStr = 'Unknown'
  if (authors && authors.length > 0) {
    if (authors.length === 1) {
      authorsStr = authors[0]
    } else if (authors.length === 2) {
      authorsStr = `${authors[0]} & ${authors[1]}`
    } else {
      authorsStr = authors.slice(0, -1).join(', ') + `, & ${authors[authors.length - 1]}`
    }
  }

  const displayYear = year || 'n.d.'
  const displayTitle = title || 'Untitled'

  // Format based on entry type
  let citation = `${authorsStr} (${displayYear}). ${displayTitle}.`

  if (entry_type === 'article' && journal) {
    citation += ` ${journal}`
    if (volume) citation += `, ${volume}`
    if (pages) citation += `, ${pages}`
    citation += '.'
  } else if ((entry_type === 'book' || entry_type === 'incollection') && publisher) {
    citation += ` ${publisher}.`
  } else if ((entry_type === 'techreport' || entry_type === 'misc') && institution) {
    citation += ` ${institution}.`
  }

  if (url) {
    citation += ` Retrieved from ${url}`
  }

  return citation
}

/**
 * Extract all citation keys from content
 * @param {string} content - Markdown content with [@key] citations
 * @returns {string[]} Array of unique citation keys
 */
export function extractCitationKeys(content) {
  if (!content) return []

  const pattern = /\[@([^\]]+)\]/g
  const keys = new Set()

  let match
  while ((match = pattern.exec(content)) !== null) {
    // Handle multiple citations: [@key1; @key2]
    const citationText = match[1]
    const individualKeys = citationText.split(/[;,]/).map(k => k.trim().replace(/^@/, ''))
    individualKeys.forEach(k => {
      if (k) keys.add(k)
    })
  }

  return Array.from(keys)
}

/**
 * Render citations in content, replacing [@key] with (Author, Year)
 * @param {string} content - Content with [@key] citations
 * @param {Object} bibliography - Map of citation_key -> entry object
 * @returns {string} Content with rendered citations
 */
export function renderCitations(content, bibliography) {
  if (!content || !bibliography) return content

  const bibMap = {}
  if (Array.isArray(bibliography)) {
    bibliography.forEach(entry => {
      bibMap[entry.citation_key] = entry
    })
  } else {
    Object.assign(bibMap, bibliography)
  }

  return content.replace(/\[@([^\]]+)\]/g, (match, citationText) => {
    // Handle multiple citations: [@key1; @key2]
    const keys = citationText.split(/[;,]/).map(k => k.trim().replace(/^@/, ''))

    const formatted = keys.map(key => {
      const entry = bibMap[key]
      if (entry) {
        return formatInlineCitation(entry.authors, entry.year).slice(1, -1) // Remove outer parens
      }
      return `[${key}]` // Missing citation
    })

    if (formatted.length === 1) {
      const entry = bibMap[keys[0]]
      if (entry) {
        return formatInlineCitation(entry.authors, entry.year)
      }
      return `([${keys[0]}])`
    }

    return `(${formatted.join('; ')})`
  })
}

/**
 * Generate bibliography section from used citations
 * @param {string[]} usedKeys - Array of citation keys used in content
 * @param {Object[]} bibliography - Array of bibliography entries
 * @returns {string} Formatted bibliography section
 */
export function generateBibliographySection(usedKeys, bibliography) {
  if (!usedKeys || usedKeys.length === 0 || !bibliography) {
    return ''
  }

  const bibMap = {}
  bibliography.forEach(entry => {
    bibMap[entry.citation_key] = entry
  })

  // Sort by first author's last name
  const sortedKeys = [...usedKeys].sort((a, b) => {
    const entryA = bibMap[a]
    const entryB = bibMap[b]

    const getFirstAuthorLast = (entry) => {
      if (!entry?.authors?.[0]) return ''
      const author = entry.authors[0]
      if (author.includes(',')) return author.split(',')[0].toLowerCase()
      const parts = author.split(/\s+/)
      return parts[parts.length - 1].toLowerCase()
    }

    return getFirstAuthorLast(entryA).localeCompare(getFirstAuthorLast(entryB))
  })

  const entries = sortedKeys
    .map(key => bibMap[key])
    .filter(Boolean)
    .map(entry => formatBibliographyEntry(entry))

  return entries.join('\n\n')
}

/**
 * Get citation tooltip content
 * @param {Object} entry - Bibliography entry
 * @returns {string} Full citation for tooltip
 */
export function getCitationTooltip(entry) {
  if (!entry) return 'Citation not found'
  return formatBibliographyEntry(entry)
}

/**
 * Parse content and return array of text and citation segments for React rendering
 * @param {string} content - Content with [@key] citations
 * @param {Object[]} bibliography - Array of bibliography entries
 * @returns {Array} Array of { type: 'text' | 'citation', value: string, entry?: Object }
 */
export function parseContentWithCitations(content, bibliography) {
  if (!content) return []
  if (!bibliography || bibliography.length === 0) {
    return [{ type: 'text', value: content }]
  }

  const bibMap = {}
  bibliography.forEach(entry => {
    bibMap[entry.citation_key] = entry
  })

  const segments = []
  const pattern = /\[@([^\]]+)\]/g
  let lastIndex = 0
  let match

  while ((match = pattern.exec(content)) !== null) {
    // Add text before citation
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: content.slice(lastIndex, match.index) })
    }

    // Parse citation keys (handles multiple: [@key1; @key2])
    const citationText = match[1]
    const keys = citationText.split(/[;,]/).map(k => k.trim().replace(/^@/, ''))

    // Format inline citation
    const formatted = keys.map(key => {
      const entry = bibMap[key]
      if (entry) {
        return formatInlineCitation(entry.authors, entry.year).slice(1, -1)
      }
      return `[${key}]`
    })

    // Create citation segment with all matched entries
    const entries = keys.map(k => bibMap[k]).filter(Boolean)
    segments.push({
      type: 'citation',
      value: formatted.length === 1
        ? `(${formatted[0]})`
        : `(${formatted.join('; ')})`,
      entries,
      keys
    })

    lastIndex = match.index + match[0].length
  }

  // Add remaining text
  if (lastIndex < content.length) {
    segments.push({ type: 'text', value: content.slice(lastIndex) })
  }

  return segments
}
