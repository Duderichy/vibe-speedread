import { useState, useCallback, useRef, useEffect } from 'react'
import { calculateWordDelay } from '../services/epubParser'

export function useRSVP(words, initialWpm = 300) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [wpm, setWpm] = useState(initialWpm)
  const [isPlaying, setIsPlaying] = useState(false)
  const timeoutRef = useRef(null)

  const currentWord = words[currentIndex] || ''
  const progress = words.length > 0 ? (currentIndex / words.length) * 100 : 0
  const wordsRemaining = words.length - currentIndex
  const timeRemaining = Math.ceil((wordsRemaining / wpm) * 60)

  const play = useCallback(() => {
    setIsPlaying(true)
  }, [])

  const pause = useCallback(() => {
    setIsPlaying(false)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause()
    } else {
      play()
    }
  }, [isPlaying, play, pause])

  const restart = useCallback(() => {
    pause()
    setCurrentIndex(0)
  }, [pause])

  const skipForward = useCallback((count = 10) => {
    setCurrentIndex(prev => Math.min(prev + count, words.length - 1))
  }, [words.length])

  const skipBackward = useCallback((count = 10) => {
    setCurrentIndex(prev => Math.max(prev - count, 0))
  }, [])

  const goToPosition = useCallback((index) => {
    setCurrentIndex(Math.max(0, Math.min(index, words.length - 1)))
  }, [words.length])

  const goToPercent = useCallback((percent) => {
    const index = Math.floor((percent / 100) * words.length)
    goToPosition(index)
  }, [words.length, goToPosition])

  // Main playback loop
  useEffect(() => {
    if (!isPlaying || currentIndex >= words.length) {
      if (currentIndex >= words.length && words.length > 0) {
        setIsPlaying(false)
      }
      return
    }

    const delay = calculateWordDelay(currentWord, wpm)

    timeoutRef.current = setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
    }, delay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [isPlaying, currentIndex, currentWord, wpm, words.length])

  // Reset index when words change
  useEffect(() => {
    setCurrentIndex(0)
    setIsPlaying(false)
  }, [words])

  return {
    currentWord,
    currentIndex,
    progress,
    wordsRemaining,
    timeRemaining,
    wpm,
    setWpm,
    isPlaying,
    play,
    pause,
    toggle,
    restart,
    skipForward,
    skipBackward,
    goToPosition,
    goToPercent,
  }
}
