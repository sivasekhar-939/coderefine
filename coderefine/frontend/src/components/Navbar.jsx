import { Link, useLocation } from 'react-router-dom'
import { Code2, Zap } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-white">
          <div className="bg-blue-600 rounded-lg p-1">
            <Code2 size={18} className="text-white" />
          </div>
          <span>Code<span className="text-blue-400">Refine</span></span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/review"
            className={`flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-lg font-medium transition-all ${
              location.pathname === '/review'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <Zap size={14} />
            Start Review
          </Link>
          <a
            href="https://openrouter.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Powered by OpenRouter
          </a>
        </div>
      </div>
    </nav>
  )
}
