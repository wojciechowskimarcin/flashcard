import { useState, useCallback } from 'react'

/**
 * Hook zarządzający trybem grup:
 *  - groupView: 'list' | 'learn' | 'test' | 'result'
 *  - groupSession: aktualnie działająca sesja grupy
 */
export function useGroups() {
  const [groupView,    setGroupView]    = useState('list')
  const [groupSession, setGroupSession] = useState(null)
  /*
    groupSession shape:
    {
      group,          // obiekt grupy { id, label, range, words }
      mode,           // 'learn' | 'test'
      queue,          // [...words] przetasowane
      index,          // aktualny indeks
      flipped,        // czy karta obrócona
      // tylko test:
      score,          // liczba poprawnych
      answers,        // [{word, correct: bool}]
      done,           // boolean
    }
  */

  // Tasowanie Fisher-Yates
  const shuffle = (arr) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  // Nauka grupy — fiszki bez punktacji, każdą widzisz raz
  const startLearn = useCallback((group) => {
    setGroupSession({
      group,
      mode:    'learn',
      queue:   shuffle(group.words),
      index:   0,
      flipped: false,
      done:    false,
    })
    setGroupView('learn')
  }, [])

  // Test grupy — fiszki z punktacją
  const startTest = useCallback((group) => {
    setGroupSession({
      group,
      mode:    'test',
      queue:   shuffle(group.words),
      index:   0,
      flipped: false,
      score:   0,
      answers: [],
      done:    false,
    })
    setGroupView('test')
  }, [])

  // Odwróć kartę
  const groupFlip = useCallback(() => {
    setGroupSession(s => s ? { ...s, flipped: true } : s)
  }, [])

  // Odpowiedź w trybie nauki (correct = null — nie liczymy)
  const groupLearnNext = useCallback(() => {
    setGroupSession(s => {
      if (!s) return s
      const next = s.index + 1
      if (next >= s.queue.length) return { ...s, done: true, flipped: false }
      return { ...s, index: next, flipped: false }
    })
  }, [])

  // Odpowiedź w trybie testu
  const groupTestAnswer = useCallback((correct) => {
    setGroupSession(s => {
      if (!s) return s
      const word    = s.queue[s.index]
      const answers = [...s.answers, { word, correct }]
      const score   = s.score + (correct ? 1 : 0)
      const next    = s.index + 1
      if (next >= s.queue.length) {
        return { ...s, answers, score, done: true, flipped: false }
      }
      return { ...s, answers, score, index: next, flipped: false }
    })
  }, [])

  // Powtórz test z tą samą grupą
  const retryTest = useCallback(() => {
    setGroupSession(s => s ? {
      ...s,
      queue:   [...s.group.words].sort(() => Math.random() - 0.5),
      index:   0,
      flipped: false,
      score:   0,
      answers: [],
      done:    false,
    } : s)
    setGroupView('test')
  }, [])

  const exitGroup = useCallback(() => {
    setGroupSession(null)
    setGroupView('list')
  }, [])

  return {
    groupView, setGroupView,
    groupSession,
    startLearn, startTest,
    groupFlip, groupLearnNext, groupTestAnswer,
    retryTest, exitGroup,
  }
}
