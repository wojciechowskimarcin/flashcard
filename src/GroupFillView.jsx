import { useState, useEffect } from 'react'
import Confetti from './Confetti.jsx'

function highlightBlank(text, word) {
  // Zamień **słowo** na _____  (ukryte)
  const clean = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rx = new RegExp(`\\*\\*${clean}\\*\\*`, 'gi')
  const parts = text.split(rx)
  return parts.reduce((acc, part, i) => {
    if (i > 0) acc.push(<span key={`blank-${i}`} className="fill-blank">_____</span>)
    acc.push(part)
    return acc
  }, [])
}

function highlightAnswer(text, word, correct) {
  const clean = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rx = new RegExp(`\\*\\*(${clean})\\*\\*`, 'gi')
  const parts = text.split(rx)
  return parts.reduce((acc, part, i) => {
    if (i % 2 === 1) {
      acc.push(
        <span key={i} className={`fill-revealed ${correct ? 'correct' : 'incorrect'}`}>
          {part}
        </span>
      )
    } else {
      acc.push(part)
    }
    return acc
  }, [])
}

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
                {a.chosen && (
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

export default function GroupFillView({ session, onAnswer, onNext, onExit }) {
  if (!session) return null

  const { queue, index, done, score, fillOptions, answered, group } = session
  const total    = queue.length
  const progress = done ? 100 : (index / total) * 100

  if (done) return (
    <ResultScreen
      session={session}
      onRetry={onNext}   // onNext w trybie done = retry (obsługiwane w App)
      onExit={onExit}
    />
  )

  const word = queue[index]

  // Wybierz zdanie — preferuj s1_en, fallback s2_en
  // Zdanie musi zawierać **słowo** do ukrycia
  const rawSentence = word.s1_en?.includes(`**${word.en}**`) ? word.s1_en
    : word.s2_en?.includes(`**${word.en}**`) ? word.s2_en
    : word.s1_en || word.s2_en || ''

  const isAnswered  = answered !== null
  const wasCorrect  = isAnswered && answered === fillOptions.correctIdx

  return (
    <div className="study">
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width:`${progress}%` }} />
      </div>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <span className="session-counter" style={{ margin:0 }}>{index + 1} / {total}</span>
        <span style={{ fontSize:'0.78rem', color:'var(--neon-green)' }}>✓ {score}</span>
      </div>

      {/* Karta zdania */}
      <div className="fill-card">
        <div className="fill-card-label">
          🧩 Uzupełnij zdanie — wybierz właściwe słowo
        </div>

        <p className="fill-sentence">
          {isAnswered
            ? highlightAnswer(rawSentence, word.en, wasCorrect)
            : highlightBlank(rawSentence, word.en)
          }
        </p>

        {/* Tłumaczenie zdania — zawsze widoczne jako wskazówka */}
        {(word.s1_en === rawSentence ? word.s1_pl : word.s2_pl) && (
          <p className="fill-translation">
            {word.s1_en === rawSentence ? word.s1_pl : word.s2_pl}
          </p>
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

      {/* Opcje 1 z 5 */}
      <div className="fill-options">
        {fillOptions.options.map((opt, i) => {
          let cls = 'fill-option'
          if (isAnswered) {
            if (i === fillOptions.correctIdx)      cls += ' correct'
            else if (i === answered)               cls += ' wrong'
            else                                   cls += ' dimmed'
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

      {/* Przycisk Dalej */}
      {isAnswered && (
        <button className="start-btn" style={{ marginTop:12 }} onClick={onNext}>
          {index + 1 < total ? 'Dalej →' : 'Zobacz wyniki'}
        </button>
      )}
    </div>
  )
}
