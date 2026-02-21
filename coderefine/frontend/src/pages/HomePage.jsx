import { useNavigate } from 'react-router-dom'
import { Code2, Shield, Zap, RefreshCw, ArrowRight, Github } from 'lucide-react'

const features = [
  {
    icon: <Code2 className="text-blue-400" size={22} />,
    title: 'Bug Detection',
    desc: 'Finds logic errors, null references, unhandled exceptions, and off-by-one errors across 20+ languages.',
  },
  {
    icon: <Shield className="text-red-400" size={22} />,
    title: 'Security Analysis',
    desc: 'Detects SQL injection, XSS, hardcoded secrets, insecure deserialization, and OWASP Top 10 vulnerabilities.',
  },
  {
    icon: <Zap className="text-yellow-400" size={22} />,
    title: 'Performance Insights',
    desc: 'Spots N+1 queries, memory leaks, inefficient algorithms, and blocking I/O patterns.',
  },
  {
    icon: <RefreshCw className="text-green-400" size={22} />,
    title: 'Auto Refactoring',
    desc: 'Returns a complete, cleaned-up version of your code with all improvements applied.',
  },
]

const SAMPLE_LANGUAGES = ['Python', 'JavaScript', 'TypeScript', 'Java', 'Go', 'Rust', 'C++', 'PHP']

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="text-center py-20 lg:py-28">
        <div className="inline-flex items-center gap-2 bg-blue-950/60 border border-blue-800 rounded-full px-4 py-1.5 text-xs text-blue-300 mb-6">
          <Zap size={12} />
          Generative AI-Powered Code Review
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white mb-5 leading-tight">
          Review Code.<br />
          <span className="text-blue-400">Ship Confidence.</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10">
          CodeRefine analyzes your source code in seconds — detecting bugs, security vulnerabilities,
          and performance issues, then delivers a fully refactored version with plain-English explanations.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate('/review')} className="btn-primary text-base px-8 py-3">
            Start Code Review <ArrowRight size={16} />
          </button>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-base px-8 py-3"
          >
            <Github size={16} /> View on GitHub
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-16">
        {features.map((f) => (
          <div key={f.title} className="card p-5 hover:border-gray-700 transition-colors">
            <div className="bg-gray-800 rounded-lg w-10 h-10 flex items-center justify-center mb-3">
              {f.icon}
            </div>
            <h3 className="font-semibold text-white mb-1.5">{f.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Language support */}
      <section className="card p-6 mb-16 text-center">
        <h2 className="text-lg font-semibold text-white mb-3">Supports 20+ Languages</h2>
        <div className="flex flex-wrap gap-2 justify-center">
          {SAMPLE_LANGUAGES.map((lang) => (
            <span key={lang} className="bg-gray-800 text-gray-300 text-sm px-3 py-1 rounded-full">
              {lang}
            </span>
          ))}
          <span className="bg-gray-800 text-gray-500 text-sm px-3 py-1 rounded-full">+ more</span>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center pb-20">
        <h2 className="text-2xl font-bold text-white mb-3">Ready to clean up your code?</h2>
        <p className="text-gray-400 mb-6">Paste your code and get an AI-powered review in under 10 seconds.</p>
        <button onClick={() => navigate('/review')} className="btn-primary mx-auto text-base px-8 py-3">
          Launch Code Review <ArrowRight size={16} />
        </button>
      </section>
    </div>
  )
}
