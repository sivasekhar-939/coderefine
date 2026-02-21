import { Bug, Shield, Zap, Code, AlertTriangle } from 'lucide-react'
import IssueCard from './IssueCard'
import ScoreBadge from './ScoreBadge'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'bug', label: 'Bugs', icon: <Bug size={12} /> },
  { key: 'security', label: 'Security', icon: <Shield size={12} /> },
  { key: 'performance', label: 'Performance', icon: <Zap size={12} /> },
  { key: 'style', label: 'Style', icon: <Code size={12} /> },
]

export default function ReviewPanel({ result, filter, setFilter, onIssueClick }) {
  if (!result) return null

  const filteredIssues =
    filter === 'all' ? result.issues : result.issues.filter((i) => i.type === filter)

  const counts = {
    all: result.issues.length,
    bug: result.issues.filter((i) => i.type === 'bug').length,
    security: result.issues.filter((i) => i.type === 'security').length,
    performance: result.issues.filter((i) => i.type === 'performance').length,
    style: result.issues.filter((i) => i.type === 'style').length,
  }

  return (
    <div className="flex flex-col h-full">
      {/* Summary header */}
      <div className="flex items-start gap-4 p-4 border-b border-gray-800">
        <ScoreBadge score={result.score} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full font-mono uppercase">
              {result.language}
            </span>
            <span className="text-xs text-gray-500">{result.total_issues} issue{result.total_issues !== 1 ? 's' : ''}</span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{result.summary}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 px-3 py-2 border-b border-gray-800 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            disabled={counts[f.key] === 0 && f.key !== 'all'}
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              filter === f.key
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            {f.icon}
            {f.label}
            {counts[f.key] > 0 && (
              <span className={`ml-0.5 rounded-full px-1.5 py-0.5 text-xs ${filter === f.key ? 'bg-blue-500' : 'bg-gray-700'}`}>
                {counts[f.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Issues list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredIssues.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <AlertTriangle size={32} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No {filter !== 'all' ? filter : ''} issues found</p>
            {filter === 'all' && (
              <p className="text-xs mt-1 text-green-400">Your code looks clean!</p>
            )}
          </div>
        ) : (
          filteredIssues.map((issue, idx) => (
            <IssueCard
              key={idx}
              issue={issue}
              onClick={(line) => onIssueClick && onIssueClick(line)}
            />
          ))
        )}
      </div>
    </div>
  )
}
