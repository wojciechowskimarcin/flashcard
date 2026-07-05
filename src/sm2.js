/**
 * Algorytm SM-2 (SuperMemo 2) — ten sam co używa Anki
 *
 * Każde słówko ma stan:
 *   interval    — za ile dni pokazać ponownie (zaczyna od 0)
 *   repetitions — ile razy z rzędu odpowiedziałeś poprawnie
 *   easeFactor  — współczynnik łatwości (2.5 = neutralny, min 1.3)
 *   nextReview  — timestamp następnej powtórki (ms)
 *   history     — ostatnie wyniki ['easy','hard','again']
 */

export const QUALITY = {
  AGAIN: 0,  // zupełnie nie pamiętam — powtórz dziś
  HARD:  3,  // pamiętam, ale z trudem
  GOOD:  4,  // pamiętam poprawnie
  EASY:  5,  // bardzo łatwe
}

const MIN_EASE = 1.3
const DAY_MS   = 24 * 60 * 60 * 1000

/**
 * Oblicza nowy stan karty po odpowiedzi.
 * @param {object} card  — aktualny stan karty
 * @param {number} q     — jakość odpowiedzi (0/3/4/5)
 * @returns {object}     — nowy stan karty
 */
export function review(card, q) {
  let { interval, repetitions, easeFactor } = card

  if (q < 3) {
    // Błąd — zacznij od nowa
    repetitions = 0
    interval    = 0
  } else {
    // Poprawna odpowiedź — oblicz nowy interval
    if (repetitions === 0)      interval = 1
    else if (repetitions === 1) interval = 6
    else                        interval = Math.round(interval * easeFactor)

    repetitions += 1
  }

  // Aktualizuj easeFactor (wzór SM-2)
  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  if (easeFactor < MIN_EASE) easeFactor = MIN_EASE

  const now = Date.now()
  // interval=0 → powtórz za ~10 minut (dziś); interval>0 → za N dni
  const nextReview = interval === 0
    ? now + 10 * 60 * 1000
    : now + interval * DAY_MS

  return {
    ...card,
    interval,
    repetitions,
    easeFactor: Math.round(easeFactor * 100) / 100,
    nextReview,
    lastReview: now,
    history: [...(card.history || []).slice(-9), q >= 3 ? 'ok' : 'fail'],
  }
}

/**
 * Tworzy świeży stan dla nowej karty.
 */
export function newCard(id) {
  return {
    id,
    interval:    0,
    repetitions: 0,
    easeFactor:  2.5,
    nextReview:  0,      // 0 = nigdy nie widziana = zawsze gotowa do nauki
    lastReview:  null,
    history:     [],
  }
}

/**
 * Zwraca karty gotowe do powtórki teraz (nextReview <= Date.now()).
 * Posortowane: najpierw przeterminowane / nowe, potem po easeFactor (trudniejsze pierwsze).
 */
export function getDueCards(cards) {
  const now = Date.now()
  return cards
    .filter(c => c.nextReview <= now)
    .sort((a, b) => {
      // Nowe (nextReview===0) i przeterminowane — najpierw
      if (a.nextReview === 0 && b.nextReview !== 0) return -1
      if (b.nextReview === 0 && a.nextReview !== 0) return 1
      // Spośród pozostałych: trudniejsze (niższy easeFactor) pierwsze
      return a.easeFactor - b.easeFactor
    })
}

/**
 * Statystyki dla widoku postępu.
 */
export function getStats(cards) {
  const now = Date.now()
  const total    = cards.length
  const newCards = cards.filter(c => c.repetitions === 0).length
  const due      = cards.filter(c => c.nextReview <= now && c.repetitions > 0).length
  const learning = cards.filter(c => c.repetitions > 0 && c.interval < 7).length
  const mature   = cards.filter(c => c.interval >= 7).length

  // Streak — ile dni z rzędu uczyłeś się
  const reviews = cards
    .filter(c => c.lastReview)
    .map(c => c.lastReview)
    .sort((a, b) => b - a)

  let streak = 0
  if (reviews.length > 0) {
    const days = [...new Set(reviews.map(r => new Date(r).toDateString()))]
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - DAY_MS).toDateString()
    if (days[0] === today || days[0] === yesterday) {
      streak = 1
      for (let i = 1; i < days.length; i++) {
        const prev = new Date(new Date(days[i-1]).getTime() - DAY_MS).toDateString()
        if (days[i] === prev) streak++
        else break
      }
    }
  }

  const accuracy = (() => {
    const allHistory = cards.flatMap(c => c.history)
    if (allHistory.length === 0) return null
    return Math.round(allHistory.filter(h => h === 'ok').length / allHistory.length * 100)
  })()

  return { total, newCards, due, learning, mature, streak, accuracy }
}
