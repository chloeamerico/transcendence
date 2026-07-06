
interface ProgressBarProps {
  value: number
  max?: number  // valeur maximale, par defaut 100
}

function ProgressBar({ value, max = 100 }: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <div className="w-full bg-[#eef0fb] rounded-full h-2.5">
      <div
        className="bg-dark-blue h-2 rounded-full transition-all duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

export default ProgressBar