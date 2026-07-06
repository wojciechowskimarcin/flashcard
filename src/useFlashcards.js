import { useState, useCallback, useEffect } from 'react'
import { newCard, review, getDueCards, getStats } from './sm2.js'

const PROGRESS_KEY = 'flashcards_progress_v1'

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

function saveProgress(cards) {
  const map = {}
  cards.forEach(c => { map[c.word.id] = {
    id: c.word.id, interval: c.interval, repetitions: c.repetitions,
    easeFactor: c.easeFactor, nextReview: c.nextReview,
    lastReview: c.lastReview, history: c.history,
  }})
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map))
}

function buildCards(words) {
  const saved = loadProgress()
  return words.map(w => ({
    word: w,
    ...(saved[w.id] ?? newCard(w.id)),
  }))
}

export function useFlashcards(words) {
  const [cards, setCards]     = useState(() => buildCards(words))
  const [session, setSession] = useState(null)
  const [view, setView]       = useState('home')

  // Przebuduj karty gdy lista słówek się zmieni (admin dodał/usunął)
  useEffect(() => {
    setCards(buildCards(words))
  }, [words])

  useEffect(() => { saveProgress(cards) }, [cards])

  const stats    = getStats(cards)
  const dueCards = getDueCards(cards)

  const startSession = useCallback(() => {
    const queue = dueCards.slice(0, 20)
    if (!queue.length) return
    setSession({ queue, index: 0, flipped: false, done: false })
    setView('study')
  }, [dueCards])

  const flip = useCallback(() => {
    setSession(s => s ? { ...s, flipped: true } : s)
  }, [])

  const answer = useCallback((quality) => {
    setSession(s => {
      if (!s) return s
      const card    = s.queue[s.index]
      const updated = review(card, quality)
      setCards(prev => prev.map(c =>
        c.word.id === card.word.id ? { ...c, ...updated } : c
      ))
      const next = s.index + 1
      if (next >= s.queue.length) return { ...s, flipped: false, done: true }
      return { ...s, index: next, flipped: false }
    })
  }, [])

  const endSession = useCallback(() => {
    setSession(null)
    setView('home')
  }, [])

  const resetProgress = useCallback(() => {
    localStorage.removeItem(PROGRESS_KEY)
    setCards(buildCards(words))
    setSession(null)
    setView('home')
  }, [words])

  return {
    cards, stats, dueCards,
    session, view, setView,
    startSession, flip, answer, endSession, resetProgress,
  }
}
