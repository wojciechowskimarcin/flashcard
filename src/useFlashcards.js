import { useState, useCallback, useEffect } from 'react'
import WORDS from './words.json'
import { newCard, review, getDueCards, getStats } from './sm2.js'

const STORAGE_KEY = 'flashcards_progress_v1'

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveProgress(cards) {
  const map = {}
  cards.forEach(c => { map[c.id] = c })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
}

/**
 * Inicjalizuje tablicę kart łącząc słówka z zapisanym postępem.
 */
function initCards() {
  const saved = loadProgress()
  return WORDS.map(w => ({
    word: w,
    ...(saved[w.id] ?? newCard(w.id)),
  }))
}

export function useFlashcards() {
  const [cards, setCards]       = useState(initCards)
  const [session, setSession]   = useState(null)   // null | { queue, index, flipped, done }
  const [view, setView]         = useState('home')  // 'home' | 'study' | 'stats'

  // Zapisz do localStorage przy każdej zmianie kart
  useEffect(() => {
    saveProgress(cards)
  }, [cards])

  const stats    = getStats(cards)
  const dueCards = getDueCards(cards)

  // ── Sesja nauki ─────────────────────────────────────────────────────────

  const startSession = useCallback(() => {
    const queue = dueCards.slice(0, 20) // max 20 kart na sesję
    if (queue.length === 0) return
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

      // Zaktualizuj kartę w głównej tablicy
      setCards(prev => prev.map(c =>
        c.word.id === card.word.id ? { ...c, ...updated } : c
      ))

      const nextIndex = s.index + 1
      if (nextIndex >= s.queue.length) {
        return { ...s, flipped: false, done: true }
      }
      return { ...s, index: nextIndex, flipped: false }
    })
  }, [])

  const endSession = useCallback(() => {
    setSession(null)
    setView('home')
  }, [])

  // ── Reset ────────────────────────────────────────────────────────────────

  const resetProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setCards(initCards())
    setSession(null)
    setView('home')
  }, [])

  return {
    cards, stats, dueCards,
    session, view, setView,
    startSession, flip, answer, endSession, resetProgress,
  }
}
