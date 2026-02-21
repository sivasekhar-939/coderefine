const LANGUAGES = [
  'auto', 'python', 'javascript', 'typescript', 'java', 'c', 'c++',
  'c#', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala',
  'html', 'css', 'sql', 'bash', 'r'
]

export default function LanguageSelector({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="input-field text-sm py-1.5 pr-8 cursor-pointer"
    >
      {LANGUAGES.map((lang) => (
        <option key={lang} value={lang} className="bg-gray-800 capitalize">
          {lang === 'auto' ? '⚡ Auto-Detect' : lang.charAt(0).toUpperCase() + lang.slice(1)}
        </option>
      ))}
    </select>
  )
}
