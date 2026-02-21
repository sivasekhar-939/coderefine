export default function ScoreBadge({ score }) {
  const color =
    score >= 80 ? 'text-green-400 border-green-600 bg-green-950/40' :
    score >= 60 ? 'text-yellow-400 border-yellow-600 bg-yellow-950/40' :
    score >= 40 ? 'text-orange-400 border-orange-600 bg-orange-950/40' :
    'text-red-400 border-red-600 bg-red-950/40'

  const label =
    score >= 80 ? 'Great' :
    score >= 60 ? 'Fair' :
    score >= 40 ? 'Poor' : 'Critical'

  return (
    <div className={`flex flex-col items-center justify-center w-20 h-20 rounded-full border-2 ${color}`}>
      <span className="text-2xl font-bold leading-none">{score}</span>
      <span className="text-xs font-medium mt-0.5">{label}</span>
    </div>
  )
}
