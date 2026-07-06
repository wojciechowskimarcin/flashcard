import { useState, useCallback } from 'react'

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Generuje 5 opcji do testu uzupełniania zdania.
 * Zwraca { options: [...5 słówek], correctIdx }
 * allWords — cała lista słówek (do losowania dystraktorów)
 */
export function makeFillOptions(word, allWords) {
  const distractors = allWords
    .filter(w => w.id !== word.id && w.en && w.en.trim())
    .sort(() => Math.random() - 0.5)
    .slice(0, 4)
    .map(w => w.en)

  const options = shuffle([word.en, ...distractors])
  const correctIdx = options.indexOf(word.en)
  return { options, correctIdx }
}

export function useGroups() {
  const [groupView,    setGroupView]    = useState('list')
  const [groupSession, setGroupSession] = useState(null)
  /*
    groupSession shape:
    {
      group,
      mode,         // 'learn' | 'test' | 'fill'
      direction,    // 'en-pl' | 'pl-en'
      queue,
      index,
      flipped,
      done,
      // test:
      score, answers,
      // fill:
      score, answers,
      fillOptions,  // {options, correctIdx} dla bieżącej karty
      answered,     // null | index wybranej opcji
    }
  */

  const startLearn = useCallback((group, direction = 'en-pl') => {
    setGroupSession({
      group, mode: 'learn', direction,
      queue: shuffle(group.words),
      index: 0, flipped: false, done: false,
    })
    setGroupView('learn')
  }, [])

  const startTest = useCallback((group, direction = 'en-pl') => {
    setGroupSession({
      group, mode: 'test', direction,
      queue: shuffle(group.words),
      index: 0, flipped: false,
      score: 0, answers: [], done: false,
    })
    setGroupView('test')
  }, [])

  const startFill = useCallback((group, allWords) => {
    const queue = shuffle(group.words.filter(w => w.s1_en || w.s2_en))
    if (!queue.length) return // brak słówek ze zdaniami
    const first = queue[0]
    setGroupSession({
      group, mode: 'fill', direction: 'en-pl',
      queue, allWords,
      index: 0, done: false,
      score: 0, answers: [],
      fillOptions: makeFillOptions(first, allWords),
      answered: null,
    })
    setGroupView('fill')
  }, [])

  const groupFlip = useCallback(() => {
    setGroupSession(s => s ? { ...s, flipped: true } : s)
  }, [])

  const groupLearnNext = useCallback(() => {
    setGroupSession(s => {
      if (!s) return s
      const next = s.index + 1
      if (next >= s.queue.length) return { ...s, done: true, flipped: false }
      return { ...s, index: next, flipped: false }
    })
  }, [])

  const groupTestAnswer = useCallback((correct) => {
    setGroupSession(s => {
      if (!s) return s
      const word    = s.queue[s.index]
      const answers = [...s.answers, { word, correct }]
      const score   = s.score + (correct ? 1 : 0)
      const next    = s.index + 1
      if (next >= s.queue.length) return { ...s, answers, score, done: true, flipped: false }
      return { ...s, answers, score, index: next, flipped: false }
    })
  }, [])

  // Wybór opcji w teście fill-in
  const groupFillAnswer = useCallback((chosenIdx) => {
    setGroupSession(s => {
      if (!s || s.answered !== null) return s
      const correct  = chosenIdx === s.fillOptions.correctIdx
      const word     = s.queue[s.index]
      const answers  = [...s.answers, { word, correct, chosen: s.fillOptions.options[chosenIdx] }]
      const score    = s.score + (correct ? 1 : 0)
      return { ...s, answered: chosenIdx, answers, score }
    })
  }, [])

  // Przejdź do następnego pytania w fill
  const groupFillNext = useCallback(() => {
    setGroupSession(s => {
      if (!s) return s
      const next = s.index + 1
      if (next >= s.queue.length) return { ...s, done: true, answered: null }
      const nextWord = s.queue[next]
      return {
        ...s,
        index: next,
        answered: null,
        fillOptions: makeFillOptions(nextWord, s.allWords),
      }
    })
  }, [])

  const retryTest = useCallback((mode) => {
    setGroupSession(s => {
      if (!s) return s
      const queue = [...s.group.words].sort(() => Math.random() - 0.5)
      const base  = { ...s, queue, index: 0, flipped: false, score: 0, answers: [], done: false }
      if (mode === 'fill') {
        const fillQueue = queue.filter(w => w.s1_en || w.s2_en)
        return {
          ...base,
          queue: fillQueue,
          mode: 'fill',
          fillOptions: makeFillOptions(fillQueue[0], s.allWords),
          answered: null,
        }
      }
      return base
    })
    setGroupView(s => s) // stay in same view — will be set by caller
  }, [])

  const exitGroup = useCallback(() => {
    setGroupSession(null)
    setGroupView('list')
  }, [])

  return {
    groupView, setGroupView,
    groupSession,
    startLearn, startTest, startFill,
    groupFlip, groupLearnNext,
    groupTestAnswer,
    groupFillAnswer, groupFillNext,
    retryTest, exitGroup,
  }
}
