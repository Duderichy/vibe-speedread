export function Progress({
  progress,
  currentIndex,
  totalWords,
  timeRemaining,
  onSeek,
}) {
  const formatTime = (seconds) => {
    if (seconds < 60) {
      return `${seconds}s`
    }
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins < 60) {
      return `${mins}m ${secs}s`
    }
    const hours = Math.floor(mins / 60)
    const remainingMins = mins % 60
    return `${hours}h ${remainingMins}m`
  }

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = (x / rect.width) * 100
    onSeek(percent)
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress bar */}
      <div
        onClick={handleClick}
        className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer overflow-hidden group"
      >
        <div
          className="absolute h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
        <div className="absolute inset-0 bg-blue-400 opacity-0 group-hover:opacity-20 transition-opacity" />
      </div>

      {/* Stats */}
      <div className="flex justify-between items-center mt-2 text-sm text-gray-500 dark:text-gray-400">
        <span>
          {currentIndex.toLocaleString()} / {totalWords.toLocaleString()} words
        </span>
        <span>{progress.toFixed(1)}%</span>
        <span>{formatTime(timeRemaining)} remaining</span>
      </div>
    </div>
  )
}
