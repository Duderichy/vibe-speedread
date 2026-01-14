import { useMemo } from 'react'
import { getOptimalRecognitionPoint } from '../services/epubParser'

export function RSVPReader({ word, isPlaying }) {
  const { before, focus, after } = useMemo(() => {
    if (!word) {
      return { before: '', focus: '', after: '' }
    }

    const orp = getOptimalRecognitionPoint(word)
    return {
      before: word.slice(0, orp),
      focus: word[orp] || '',
      after: word.slice(orp + 1),
    }
  }, [word])

  if (!word) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400 dark:text-gray-500 text-xl">
          Load an EPUB to start reading
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 select-none">
      {/* Focus guide lines */}
      <div className="relative w-full max-w-2xl">
        {/* Top guide line */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-2 w-0.5 h-2 bg-red-500 dark:bg-red-400" />

        {/* Word display */}
        <div className="flex items-center justify-center py-8">
          <div className="font-mono text-5xl md:text-6xl lg:text-7xl tracking-wide">
            <span className="text-gray-800 dark:text-gray-200">{before}</span>
            <span className="text-red-500 dark:text-red-400 font-bold">{focus}</span>
            <span className="text-gray-800 dark:text-gray-200">{after}</span>
          </div>
        </div>

        {/* Bottom guide line */}
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-0.5 h-2 bg-red-500 dark:bg-red-400" />
      </div>

      {/* Play state indicator */}
      <div className="mt-4">
        {isPlaying ? (
          <span className="inline-flex items-center text-sm text-green-600 dark:text-green-400">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
            Reading
          </span>
        ) : (
          <span className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400">
            <span className="w-2 h-2 bg-gray-400 rounded-full mr-2" />
            Paused
          </span>
        )}
      </div>
    </div>
  )
}
