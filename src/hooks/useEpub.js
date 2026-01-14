import { useState, useCallback } from 'react'
import { loadEpub, getAllContent } from '../services/epubParser'

export function useEpub() {
  const [book, setBook] = useState(null)
  const [metadata, setMetadata] = useState(null)
  const [toc, setToc] = useState([])
  const [words, setWords] = useState([])
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadFile = useCallback(async (file) => {
    setLoading(true)
    setError(null)

    try {
      const { book: loadedBook, metadata: meta, toc: navigation } = await loadEpub(file)
      setBook(loadedBook)
      setMetadata(meta)
      setToc(navigation)

      const { words: allWords, chapters: allChapters } = await getAllContent(loadedBook)
      setWords(allWords)
      setChapters(allChapters)
    } catch (err) {
      setError(err.message || 'Failed to load EPUB')
      console.error('Error loading EPUB:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    if (book) {
      book.destroy()
    }
    setBook(null)
    setMetadata(null)
    setToc([])
    setWords([])
    setChapters([])
    setError(null)
  }, [book])

  return {
    book,
    metadata,
    toc,
    words,
    chapters,
    loading,
    error,
    loadFile,
    reset,
  }
}
