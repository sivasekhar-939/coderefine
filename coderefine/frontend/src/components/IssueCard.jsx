import { Bug, Shield, Zap, Code, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

const TYPE_CONFIG = {
  bug: { icon: <Bug size={13} />, color: 'text-red-400 bg-red-950/50 border-red-800' },
  security: { icon: <Shield size={13} />, color: 'text-orange-400 bg-orange-950/50 border-orange-800' },
  performance: { icon: <Zap size={13} />, color: 'text-yellow-400 bg-yellow-950/50 border-yellow-800' },
  style: { icon: <Code size={13} />, color: 'text-blue-400 bg-blue-950/50 border-blue-800' },
}

const SEVERITY_CONFIG = {
  critical: 'bg-red-600 text-white',
  high: 'bg-orange-500 text-white',
  medium: 'bg-yellow-500 text-gray-900',
  low: 'bg-blue-600 text-white',
}

export default function IssueCard({ issue, onClick }) {
  const [expanded, setExpanded] = useState(false)
  const typeConf = TYPE_CONFIG[issue.type] || TYPE_CONFIG.style
  const sevClass = SEVERITY_CONFIG[issue.severity] || SEVERITY_CONFIG.low

  return (
    <div
      className={`border rounded-lg overflow-hidden transition-all ${typeConf.color} cursor-pointer`}
      onClick={() => {
        setExpanded(!expanded)
        if (issue.line && onClick) onClick(issue.line)
      }}
    >
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="flex-shrink-0">{typeConf.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{issue.title}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {issue.line && (
            <span className="text-xs text-gray-400">L{issue.line}</span>
          )}
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${sevClass}`}>
            {issue.severity}
          </span>
          {expanded ? <ChevronUp size={13} className="text-gray-400" /> : <ChevronDown size={13} className="text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="px-3 pb-3 border-t border-gray-700/50 pt-2 space-y-2">
          <p className="text-sm text-gray-300 leading-relaxed">{issue.description}</p>
          {issue.suggestion && (
            <div className="bg-gray-900/70 rounded-lg p-2.5">
              <p className="text-xs text-green-400 font-medium mb-1">Suggestion</p>
              <p className="text-xs text-gray-300 leading-relaxed font-mono whitespace-pre-wrap">{issue.suggestion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
