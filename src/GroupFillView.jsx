import { useState, useEffect, useRef } from 'react'
import Confetti from './Confetti.jsx'

/* ── Stałe rozmiarów czcionki ──────────────────────────────────────────── */
const FONT_SIZES = ['0.82rem','0.92rem','1.02rem','1.14rem','1.28rem']

/* ── Zamień słówko na ____________ ────────────────────────────────────── */
function buildBlank(sentence, wordEn) {
  // Szukaj dokładnego słowa/frazy, ignorując wielkość liter
  const escaped = wordEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rx = new RegExp(`(${escaped})`, 'gi')
  const parts = sentence.split(rx)

  return parts.map((part, i) => {
    if (rx.test(part)) {
      // To jest słówko — zamień na blank
      return <span key={i} className="fill-blank">____________</span>
    }
    return part
  })
}

/* ── Pokaż zdanie z wyróżnionym słówkiem po odpowiedzi ─────────────────── */
function buildRevealed(sentence, wordEn, correct) {
  const escaped = wordEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rx = new RegExp(`(${escaped})`, 'gi')
  const parts = sentence.split(rx)

  return parts.map((part, i) => {
    if (rx.test(part)) {
      return (
        <span key={i} className={`fill-revealed ${correct ? 'correct' : 'incorrect'}`}>
          {part}
        </span>
      )
    }
    return part
  })
}

/* ── Ekran wyników ─────────────────────────────────────────────────────── */
function ResultScreen({ session, onRetry, onExit }) {
  const [showConfetti, setShowConfetti] = useState(false)
  const { score, answers } = session
  const total     = answers.length
  const pct       = Math.round(score / total * 100)
  const isPerfect = score === total
  const wrong     = answers.filter(a => !a.correct)
  const scoreColor = isPerfect ? 'var(--neon-green)'
    : pct >= 70 ? 'var(--neon-amber)' : 'var(--neon-red)'

  useEffect(() => {
    if (isPerfect) { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 4500) }
  }, [])

  return (
    <>
      {showConfetti && <Confetti />}
      <div className="result-screen">
        {isPerfect ? (
          <div className="perfect-badge">
            <div className="perfect-stars">⭐⭐⭐</div>
            <div className="perfect-text">GRATULACJE!</div>
            <div className="perfect-sub">Uzupełniłeś bezbłędnie wszystkie zdania!</div>
          </div>
        ) : (
          <div className="result-score-wrap">
            <div className="result-emoji">{pct >= 70 ? '💪' : '📚'}</div>
            <div className="result-fraction" style={{ color: scoreColor }}>{score}/{total}</div>
            <div className="result-pct">{pct}% poprawnych</div>
            <div className="result-label">
              {pct >= 70 ? 'Świetna znajomość kontekstu!' : 'Powtórz zdania i spróbuj jeszcze raz.'}
            </div>
          </div>
        )}

        {wrong.length > 0 && (
          <div className="wrong-list">
            <div className="wrong-list-title">✗ Błędy ({wrong.length})</div>
            {wrong.map((a, i) => (
              <div key={i} className="wrong-item" style={{ flexDirection:'column', alignItems:'flex-start', gap:3 }}>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span className="wrong-en">{a.word.en}</span>
                  <span className="wrong-arrow">→</span>
                  <span className="wrong-pl">{a.word.pl}</span>
                </div>
                {a.chosen && a.chosen !== a.word.en && (
                  <span style={{ fontSize:'0.72rem', color:'var(--neon-red)' }}>
                    Wybrałeś: {a.chosen}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="result-actions">
          <button className="start-btn" onClick={onRetry}>🔄 Powtórz</button>
          <button className="btn-secondary" onClick={onExit}>Wróć do grup</button>
        </div>
      </div>
    </>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   GŁÓWNY WIDOK FILL-IN
════════════════════════════════════════════════════════════════════════ */
export default function GroupFillView({ session, onAnswer, onNext, onExit }) {
  const [fontIdx, setFontIdx] = useState(1)
  const fontSize = FONT_SIZES[fontIdx]

  if (!session) return null

  const { queue, index, done, score, fillOptions, answered } = session

  if (done) return (
    <ResultScreen session={session} onRetry={onNext} onExit={onExit} />
  )

  const word = queue[index]
  const total = queue.length

  // Dobierz zdanie — to które zawiera słówko (case-insensitive)
  const escaped = word.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rxCheck = new RegExp(escaped, 'i')
  const rawSentence =
    (word.s1_en && rxCheck.test(word.s1_en)) ? word.s1_en :
    (word.s2_en && rxCheck.test(word.s2_en)) ? word.s2_en :
    word.s1_en || word.s2_en || ''

  // Tłumaczenie pasującego zdania
  const transSentence =
    rawSentence === word.s1_en ? word.s1_pl :
    rawSentence === word.s2_en ? word.s2_pl : ''

  const isAnswered = answered !== null
  const wasCorrect = isAnswered && answered === fillOptions.correctIdx
  const progress   = (index / total) * 100

  return (
    <div className="study">
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width:`${progress}%` }} />
      </div>

      {/* Pasek górny: licznik + powiększanie czcionki */}
      <div className="fill-topbar">
        <span className="session-counter" style={{ margin:0 }}>{index + 1} / {total}</span>
        <span style={{ fontSize:'0.78rem', color:'var(--neon-green)' }}>✓ {score}</span>
        <div className="font-controls" style={{ marginBottom:0 }}>
          <button className="font-btn"
            onClick={() => setFontIdx(i => Math.max(0, i-1))}
            title="Zmniejsz czcionkę">A−</button>
          <button className="font-btn"
            onClick={() => setFontIdx(i => Math.min(FONT_SIZES.length-1, i+1))}
            title="Zwiększ czcionkę">A+</button>
        </div>
      </div>

      {/* Karta zdania */}
      <div className="fill-card" style={{ '--fill-fs': fontSize }}>
        <div className="fill-card-label">🧩 Wybierz właściwe słowo angielskie</div>

        {/* Zdanie z blankiem lub z odpowiedzią */}
        <p className="fill-sentence">
          {isAnswered
            ? buildRevealed(rawSentence, word.en, wasCorrect)
            : buildBlank(rawSentence, word.en)
          }
        </p>

        {/* Tłumaczenie polskie — zawsze widoczne jako kontekst */}
        {transSentence && (
          <p className="fill-translation">{transSentence}</p>
        )}

        {/* Feedback po odpowiedzi */}
        {isAnswered && (
          <div className={`fill-feedback ${wasCorrect ? 'correct' : 'incorrect'}`}>
            {wasCorrect
              ? `✓ Poprawnie! „${word.en}" = ${word.pl}`
              : `✗ Błędnie. Poprawna odpowiedź: „${word.en}" (${word.pl})`
            }
          </div>
        )}
      </div>

      {/* 5 opcji — ANGIELSKIE słówka */}
      <div className="fill-options" style={{ '--fill-fs': fontSize }}>
        {fillOptions.options.map((opt, i) => {
          let cls = 'fill-option'
          if (isAnswered) {
            if (i === fillOptions.correctIdx) cls += ' correct'
            else if (i === answered)          cls += ' wrong'
            else                              cls += ' dimmed'
          }
          return (
            <button
              key={i}
              className={cls}
              onClick={() => !isAnswered && onAnswer(i)}
              disabled={isAnswered}
            >
              <span className="fill-option-num">{i + 1}</span>
              <span className="fill-option-text">{opt}</span>
            </button>
          )
        })}
      </div>

      {/* Dalej — pojawia się po odpowiedzi */}
      {isAnswered && (
        <button className="start-btn" style={{ marginTop:12 }} onClick={onNext}>
          {index + 1 < total ? 'Dalej →' : 'Zobacz wyniki'}
        </button>
      )}
    </div>
  )
}
