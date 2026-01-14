export function ChapterNav({
  toc,
  chapters,
  currentIndex,
  onChapterSelect,
  isOpen,
  onToggle,
}) {
  const getCurrentChapter = () => {
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (currentIndex >= chapters[i].startIndex) {
        return i
      }
    }
    return 0
  }

  const currentChapter = getCurrentChapter()

  return (
    <div className="relative">
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span className="text-sm font-medium">Chapters</span>
      </button>

      {/* Chapter list */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-72 max-h-96 overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50">
          <div className="p-2">
            <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Table of Contents
            </h3>
            <ul className="space-y-1">
              {toc.map((item, index) => {
                const chapter = chapters[index]
                const isActive = index === currentChapter

                return (
                  <li key={item.href}>
                    <button
                      onClick={() => {
                        if (chapter) {
                          onChapterSelect(chapter.startIndex)
                        }
                        onToggle()
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        isActive
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span className="line-clamp-2">{item.label}</span>
                      {chapter && (
                        <span className="text-xs text-gray-400 dark:text-gray-500 block mt-1">
                          {chapter.wordCount.toLocaleString()} words
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
