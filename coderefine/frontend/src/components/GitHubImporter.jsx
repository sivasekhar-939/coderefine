import { useState } from 'react'
import { Github, Loader2, FileCode, ArrowRight } from 'lucide-react'
import { ingestGithub } from '../api/apiClient'

export default function GitHubImporter({ onFileSelect, onDirectAnalyze }) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [repoFiles, setRepoFiles] = useState(null)

  const handleIngest = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError('')
    setRepoFiles(null)
    try {
      const result = await ingestGithub(url.trim())
      if (result.files && result.files.length > 0) {
        setRepoFiles(result)
      } else {
        // Single file URL — directly pass to parent for analysis
        onDirectAnalyze && onDirectAnalyze(url.trim())
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleIngest()}
          placeholder="https://github.com/owner/repo or .../blob/main/file.py"
          className="input-field flex-1 text-sm"
        />
        <button
          onClick={handleIngest}
          disabled={loading || !url.trim()}
          className="btn-primary px-4"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Github size={15} />}
          {loading ? 'Fetching...' : 'Load'}
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-950/30 border border-red-800 px-3 py-2 rounded-lg">{error}</p>
      )}

      {repoFiles && (
        <div className="border border-gray-700 rounded-lg overflow-hidden">
          <p className="text-xs text-gray-400 px-3 py-2 border-b border-gray-700 bg-gray-800/50">
            {repoFiles.repo} — {repoFiles.files.length} files found. Click to analyze.
          </p>
          <div className="max-h-40 overflow-y-auto divide-y divide-gray-800">
            {repoFiles.files.map((f) => (
              <button
                key={f.path}
                onClick={() => onFileSelect && onFileSelect(f)}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-800 transition-colors text-left"
              >
                <FileCode size={13} className="text-blue-400 flex-shrink-0" />
                <span className="text-xs text-gray-300 flex-1 truncate">{f.path}</span>
                <span className="text-xs text-gray-500 flex-shrink-0">{f.language}</span>
                <ArrowRight size={11} className="text-gray-600 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
