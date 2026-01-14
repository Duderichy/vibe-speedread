import ePub from 'epubjs'

export async function loadEpub(file) {
  const arrayBuffer = await file.arrayBuffer()
  const book = ePub(arrayBuffer)
  await book.ready

  const metadata = await book.loaded.metadata
  const navigation = await book.loaded.navigation

  return {
    book,
    metadata: {
      title: metadata.title || 'Unknown Title',
      creator: metadata.creator || 'Unknown Author',
    },
    toc: navigation.toc.map(item => ({
      label: item.label,
      href: item.href,
    })),
  }
}

export async function getAllContent(book) {
  const words = []
  const chapters = []

  // Get spine items through the spine
  const spine = book.spine

  // Use spine.each or iterate through spineItems
  const spineItems = spine.spineItems || spine.items || []

  for (let i = 0; i < spineItems.length; i++) {
    const section = spineItems[i]

    try {
      // Load the section content using book.load
      const contents = await book.load(section.href)
      const chapterWords = extractTextFromContents(contents)

      if (chapterWords.length > 0) {
        chapters.push({
          href: section.href,
          startIndex: words.length,
          wordCount: chapterWords.length,
        })
        words.push(...chapterWords)
      }
    } catch (err) {
      console.warn(`Failed to load section ${section.href}:`, err)
    }
  }

  return { words, chapters }
}

function extractTextFromContents(contents) {
  if (!contents) return []

  let text = ''

  // Handle different content types
  if (typeof contents === 'string') {
    // It's HTML string, parse it
    const parser = new DOMParser()
    const doc = parser.parseFromString(contents, 'text/html')
    text = doc.body?.textContent || ''
  } else if (contents.body) {
    // It's a document
    text = contents.body.textContent || ''
  } else if (contents.textContent) {
    text = contents.textContent
  }

  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(word => word.length > 0)
}

export function calculateWordDelay(word, baseWpm) {
  const baseDelay = 60000 / baseWpm
  let delay = baseDelay

  // Add time for longer words
  if (word.length > 6) {
    delay += (word.length - 6) * 20
  }

  // Add time for punctuation
  if (/[.!?]$/.test(word)) {
    delay += 100
  } else if (/[,;:]$/.test(word)) {
    delay += 50
  }

  return delay
}

export function getOptimalRecognitionPoint(word) {
  // ORP is typically around 1/4 to 1/3 into the word
  const len = word.length
  if (len <= 1) return 0
  if (len <= 5) return Math.floor(len / 3)
  return Math.floor(len / 4) + 1
}
