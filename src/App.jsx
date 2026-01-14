import { useState, useEffect, useCallback } from 'react'
import { useEpub } from './hooks/useEpub'
import { useRSVP } from './hooks/useRSVP'
import { FileUpload } from './components/FileUpload'
import { RSVPReader } from './components/RSVPReader'
import { Controls } from './components/Controls'
import { Progress } from './components/Progress'
import { ChapterNav } from './components/ChapterNav'

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('darkMode') === 'true' ||
        window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })
  const [chapterNavOpen, setChapterNavOpen] = useState(false)

  const {
    metadata,
    toc,
    words,
    chapters,
    loading,
    error,
    loadFile,
    reset,
  } = useEpub()

  const {
    currentWord,
    currentIndex,
    progress,
    wordsRemaining,
    timeRemaining,
    wpm,
    setWpm,
    isPlaying,
    toggle,
    restart,
    skipForward,
    skipBackward,
    goToPosition,
    goToPercent,
  } = useRSVP(words)

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('darkMode', darkMode.toString())
  }, [darkMode])

  // Save WPM preference
  useEffect(() => {
    localStorage.setItem('wpm', wpm.toString())
  }, [wpm])

  // Load WPM preference
  useEffect(() => {
    const savedWpm = localStorage.getItem('wpm')
    if (savedWpm) {
      setWpm(Number(savedWpm))
    }
  }, [setWpm])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          toggle()
          break
        case 'ArrowLeft':
          e.preventDefault()
          skipBackward(e.shiftKey ? 50 : 10)
          break
        case 'ArrowRight':
          e.preventDefault()
          skipForward(e.shiftKey ? 50 : 10)
          break
        case 'ArrowUp':
          e.preventDefault()
          setWpm(prev => Math.min(prev + 25, 1000))
          break
        case 'ArrowDown':
          e.preventDefault()
          setWpm(prev => Math.max(prev - 25, 100))
          break
        case 'KeyR':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
            restart()
          }
          break
        case 'KeyD':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
            setDarkMode(prev => !prev)
          }
          break
        case 'Escape':
          setChapterNavOpen(false)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggle, skipForward, skipBackward, setWpm, restart])

  const handleFileSelect = useCallback((file) => {
    loadFile(file)
  }, [loadFile])

  const hasBook = words.length > 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {hasBook && (
              <ChapterNav
                toc={toc}
                chapters={chapters}
                currentIndex={currentIndex}
                onChapterSelect={goToPosition}
                isOpen={chapterNavOpen}
                onToggle={() => setChapterNavOpen(prev => !prev)}
              />
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {metadata?.title || 'SpeedRead'}
              </h1>
              {metadata?.creator && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  by {metadata.creator}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasBook && (
              <button
                onClick={reset}
                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Close Book
              </button>
            )}
            <button
              onClick={() => setDarkMode(prev => !prev)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Toggle dark mode (D)"
            >
              {darkMode ? (
                <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading EPUB...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="text-red-500 dark:text-red-400 text-lg">{error}</div>
            <button
              onClick={reset}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : !hasBook ? (
          <div className="py-16">
            <FileUpload onFileSelect={handleFileSelect} disabled={loading} />

            {/* Keyboard shortcuts help */}
            <div className="mt-12 max-w-lg mx-auto">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 text-center">
                Keyboard Shortcuts
              </h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded">
                  <span className="text-gray-600 dark:text-gray-400">Play/Pause</span>
                  <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Space</kbd>
                </div>
                <div className="flex justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded">
                  <span className="text-gray-600 dark:text-gray-400">Skip ±10</span>
                  <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">← →</kbd>
                </div>
                <div className="flex justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded">
                  <span className="text-gray-600 dark:text-gray-400">Skip ±50</span>
                  <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Shift + ← →</kbd>
                </div>
                <div className="flex justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded">
                  <span className="text-gray-600 dark:text-gray-400">Speed ±25</span>
                  <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">↑ ↓</kbd>
                </div>
                <div className="flex justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded">
                  <span className="text-gray-600 dark:text-gray-400">Restart</span>
                  <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">R</kbd>
                </div>
                <div className="flex justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded">
                  <span className="text-gray-600 dark:text-gray-400">Dark Mode</span>
                  <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">D</kbd>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* RSVP Display */}
            <RSVPReader word={currentWord} isPlaying={isPlaying} />

            {/* Progress */}
            <Progress
              progress={progress}
              currentIndex={currentIndex}
              totalWords={words.length}
              timeRemaining={timeRemaining}
              onSeek={goToPercent}
            />

            {/* Controls */}
            <Controls
              isPlaying={isPlaying}
              onToggle={toggle}
              onRestart={restart}
              onSkipBackward={skipBackward}
              onSkipForward={skipForward}
              wpm={wpm}
              onWpmChange={setWpm}
              disabled={!hasBook}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          SpeedRead - EPUB Speed Reader
        </div>
      </footer>
    </div>
  )
}

export default App
