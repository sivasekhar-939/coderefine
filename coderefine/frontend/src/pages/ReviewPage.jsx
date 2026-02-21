import { useState, useRef, useCallback, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import {
  Zap, Copy, Check, RotateCcw, Upload, Github,
  Code2, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2
} from 'lucide-react'
import ReviewPanel from '../components/ReviewPanel'
import GitHubImporter from '../components/GitHubImporter'
import LanguageSelector from '../components/LanguageSelector'
import LoadingOverlay from '../components/LoadingOverlay'
import { analyzeCode, analyzeFile } from '../api/apiClient'

const SAMPLE_CODE = `# Sample Python code with intentional issues for demo
import os
import sqlite3

def get_user(user_id):
    conn = sqlite3.connect("users.db")
    cursor = conn.cursor()
    # SQL Injection vulnerability
    query = "SELECT * FROM users WHERE id = " + str(user_id)
    cursor.execute(query)
    user = cursor.fetchone()
    conn.close()
    return user

def calculate_average(numbers):
    total = 0
    for i in range(len(numbers)):
        total = total + numbers[i]
    # Division without zero check
    return total / len(numbers)

SECRET_KEY = "my_super_secret_password_123"  # Hardcoded secret

def process_data(items):
    result = []
    for item in items:
        for sub in items:  # O(n²) - performance issue
            if item == sub:
                result.append(item)
    return result
`

const TABS = ['Input', 'Refactored']

export default function ReviewPage() {
  const [code, setCode] = useState(SAMPLE_CODE)
  const [language, setLanguage] = useState('auto')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadStep, setLoadStep] = useState(0)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('Input')
  const [filter, setFilter] = useState('all')
  const [copied, setCopied] = useState(false)
  const [showGithub, setShowGithub] = useState(false)
  const [fileName, setFileName] = useState(null)

  const editorRef = useRef(null)
  const refactoredRef = useRef(null)
  const fileInputRef = useRef(null)
  const stepTimerRef = useRef(null)

  const startLoadingAnimation = useCallback(() => {
    setLoadStep(0)
    let step = 0
    stepTimerRef.current = setInterval(() => {
      step = Math.min(step + 1, 6)
      setLoadStep(step)
    }, 4000)
  }, [])

  const stopLoadingAnimation = useCallback(() => {
    if (stepTimerRef.current) clearInterval(stepTimerRef.current)
  }, [])

  useEffect(() => () => stopLoadingAnimation(), [stopLoadingAnimation])

  const handleAnalyze = useCallback(async (codeOverride, langOverride, fileOverride) => {
    const codeToAnalyze = codeOverride !== undefined ? codeOverride : code
    if (!codeToAnalyze.trim()) {
      setError('Please paste some code to analyze.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    setFilter('all')
    setActiveTab('Input')
    startLoadingAnimation()

    try {
      const data = await analyzeCode({
        code: codeToAnalyze,
        language: langOverride || language,
        filename: fileOverride || fileName,
      })
      setResult(data)
      if (data.issues.length > 0) setActiveTab('Input')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
      stopLoadingAnimation()
    }
  }, [code, language, fileName, startLoadingAnimation, stopLoadingAnimation])

  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setError('')
    setLoading(true)
    startLoadingAnimation()
    try {
      const data = await analyzeFile(file)
      const text = await file.text()
      setCode(text)
      setResult(data)
      setLanguage(data.language)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
      stopLoadingAnimation()
    }
    e.target.value = ''
  }, [startLoadingAnimation, stopLoadingAnimation])

  const handleGitHubFileSelect = useCallback(async (fileInfo) => {
    setShowGithub(false)
    setLoading(true)
    setError('')
    startLoadingAnimation()
    try {
      const resp = await fetch(fileInfo.download_url)
      const text = await resp.text()
      setCode(text)
      setFileName(fileInfo.name)
      setLanguage(fileInfo.language || 'auto')
      await handleAnalyze(text, fileInfo.language, fileInfo.name)
    } catch (e) {
      setError(e.message)
      setLoading(false)
      stopLoadingAnimation()
    }
  }, [handleAnalyze, startLoadingAnimation, stopLoadingAnimation])

  const handleGitHubDirectAnalyze = useCallback((url) => {
    setShowGithub(false)
    analyzeCode({ code: '', github_url: url, language: 'auto' })
      .then(data => setResult(data))
      .catch(e => setError(e.message))
  }, [])

  const handleIssueClick = useCallback((line) => {
    const ref = activeTab === 'Input' ? editorRef : refactoredRef
    ref.current?.revealLineInCenter(line)
    ref.current?.setPosition({ lineNumber: line, column: 1 })
  }, [activeTab])

  const handleCopy = useCallback(() => {
    const text = activeTab === 'Refactored' && result
      ? result.refactored_code
      : code
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [activeTab, code, result])

  const handleReset = useCallback(() => {
    setCode(SAMPLE_CODE)
    setResult(null)
    setError('')
    setFileName(null)
    setLanguage('auto')
    setFilter('all')
    setActiveTab('Input')
  }, [])

  const editorOptions = {
    fontSize: 13,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    padding: { top: 12, bottom: 12 },
    lineNumbers: 'on',
    renderLineHighlight: 'line',
    smoothScrolling: true,
  }

  const monacoLang = language === 'auto' || language === 'unknown'
    ? 'plaintext'
    : language === 'c++' ? 'cpp'
    : language === 'c#' ? 'csharp'
    : language

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-800 bg-gray-950 flex-wrap">
        <LanguageSelector value={language} onChange={setLanguage} />

        <button
          onClick={() => setShowGithub(!showGithub)}
          className={`btn-secondary text-sm py-1.5 ${showGithub ? 'ring-1 ring-blue-500' : ''}`}
        >
          <Github size={14} />
          GitHub
          {showGithub ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary text-sm py-1.5"
        >
          <Upload size={14} /> Upload File
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".py,.js,.ts,.jsx,.tsx,.java,.c,.cpp,.cs,.go,.rs,.rb,.php,.swift,.kt,.sql,.html,.css,.sh,.r,.txt"
          onChange={handleFileUpload}
          className="hidden"
        />

        {fileName && (
          <span className="text-xs text-blue-400 bg-blue-950/40 border border-blue-800 px-2 py-1 rounded-lg">
            {fileName}
          </span>
        )}

        <div className="flex-1" />

        <button onClick={handleReset} className="btn-secondary text-sm py-1.5">
          <RotateCcw size={14} /> Reset
        </button>
        <button onClick={handleCopy} className="btn-secondary text-sm py-1.5">
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          onClick={() => handleAnalyze()}
          disabled={loading}
          className="btn-primary text-sm py-1.5"
        >
          <Zap size={14} />
          {loading ? 'Analyzing...' : 'Analyze Code'}
        </button>
      </div>

      {/* GitHub importer dropdown */}
      {showGithub && (
        <div className="px-4 py-3 border-b border-gray-800 bg-gray-900/50">
          <GitHubImporter
            onFileSelect={handleGitHubFileSelect}
            onDirectAnalyze={handleGitHubDirectAnalyze}
          />
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="mx-4 mt-2 flex items-center gap-2 text-red-400 bg-red-950/30 border border-red-800 rounded-lg px-4 py-2.5 text-sm">
          <AlertTriangle size={15} className="flex-shrink-0" />
          {error}
          <button onClick={() => setError('')} className="ml-auto text-gray-500 hover:text-gray-300">✕</button>
        </div>
      )}

      {/* Main split panel */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0 overflow-hidden min-h-0">

        {/* LEFT — Code Editor */}
        <div className="flex flex-col border-r border-gray-800 overflow-hidden relative">
          {/* Editor tabs */}
          <div className="flex items-center gap-1 px-3 py-1.5 border-b border-gray-800 bg-gray-900/50">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                disabled={tab === 'Refactored' && !result}
                className={`text-xs px-3 py-1 rounded font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
                  activeTab === tab
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab === 'Refactored' ? (
                  <span className="flex items-center gap-1">
                    <Code2 size={11} /> {tab}
                    {result && <span className="text-green-400 text-xs">✓</span>}
                  </span>
                ) : tab}
              </button>
            ))}
            {result && activeTab === 'Refactored' && (
              <span className="ml-auto text-xs text-green-400 flex items-center gap-1">
                <CheckCircle2 size={12} /> AI Refactored
              </span>
            )}
          </div>

          {/* Monaco Editor */}
          <div className="flex-1 overflow-hidden relative">
            {loading && <LoadingOverlay step={loadStep} />}

            {activeTab === 'Input' ? (
              <Editor
                height="100%"
                language={monacoLang}
                value={code}
                onChange={(val) => setCode(val || '')}
                onMount={(editor) => { editorRef.current = editor }}
                theme="vs-dark"
                options={editorOptions}
              />
            ) : (
              <Editor
                height="100%"
                language={monacoLang}
                value={result?.refactored_code || ''}
                onMount={(editor) => { refactoredRef.current = editor }}
                theme="vs-dark"
                options={{ ...editorOptions, readOnly: true }}
              />
            )}
          </div>
        </div>

        {/* RIGHT — Review Results */}
        <div className="flex flex-col overflow-hidden bg-gray-950">
          {!result && !loading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 max-w-sm">
                <Zap size={40} className="text-blue-400 mx-auto mb-4" />
                <h2 className="text-white font-semibold text-lg mb-2">Ready to Review</h2>
                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  Paste your code in the editor, choose a language, then click <strong className="text-white">Analyze Code</strong>.
                </p>
                <p className="text-xs text-gray-600">
                  Supports 20+ languages • Powered by OpenRouter AI
                </p>
              </div>
            </div>
          ) : (
            <ReviewPanel
              result={result}
              filter={filter}
              setFilter={setFilter}
              onIssueClick={handleIssueClick}
            />
          )}
        </div>
      </div>
    </div>
  )
}
