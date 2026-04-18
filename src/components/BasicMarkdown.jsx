import ReactMarkdown from 'react-markdown'

export default function BasicMarkdown({ content }) {
  if (!content) {
    return <span className="italic text-secondary-400">No content yet</span>
  }

  return <ReactMarkdown>{content}</ReactMarkdown>
}
