import { Loader2 } from 'lucide-react'

const MESSAGES = [
  'Reading your code...',
  'Detecting language...',
  'Analyzing for bugs...',
  'Scanning security issues...',
  'Checking performance...',
  'Generating refactored version...',
  'Almost done...',
]

export default function LoadingOverlay({ step = 0 }) {
  const msg = MESSAGES[Math.min(step, MESSAGES.length - 1)]
  return (
    <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-10">
      <Loader2 size={36} className="text-blue-400 animate-spin mb-3" />
      <p className="text-white font-medium">{msg}</p>
      <p className="text-gray-500 text-sm mt-1">This may take up to 30 seconds</p>
    </div>
  )
}
