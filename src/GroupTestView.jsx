import { useState, useEffect } from 'react'
import Confetti from './Confetti.jsx'
import FlashCard from './FlashCard.jsx'

function ResultScreen({ session, onRetry, onRetryFill, onExit }) {
  const [showConfetti, setShowConfetti] = useState(false)
  const { score, answers, group } = session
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
            <div className="perfect-sub">Bezbłędny wynik — znasz wszystkie słówka!</div>
          </div>
        ) : (
          <div className="result-score-wrap">
            <div className="result-emoji">{pct >= 70 ? '💪' : '📚'}</div>
            <div className="result-fraction" style={{ color: scoreColor }}>{score}/{total}</div>
            <div className="result-pct">{pct}% poprawnych</div>
            <div className="result-label">
              {pct >= 70 ? 'Dobry wynik! Trochę jeszcze ćwicz.' : 'Powtórz i spróbuj jeszcze raz.'}
            </div>
          </div>
        )}

        {wrong.length > 0 && (
          <div className="wrong-list">
            <div className="wrong-list-title">✗ Błędy ({wrong.length})</div>
            {wrong.map((a, i) => (
              <div key={i} className="wrong-item">
                <span className="wrong-en">{a.word.en}</span>
                <span className="wrong-arrow">→</span>
                <span className="wrong-pl">{a.word.pl}</span>
              </div>
            ))}
          </div>
        )}

        <div className="result-actions">
          <button className="start-btn" onClick={onRetry}>🔄 Powtórz test</button>
          {onRetryFill && (
            <button className="btn-secondary" onClick={onRetryFill}>🧩 Test ze zdań</button>
          )}
          <button className="btn-secondary" onClick={onExit}>Wróć do grup</button>
        </div>
      </div>
    </>
  )
}

export default function GroupTestView({ session, onFlip, onAnswer, onRetry, onRetryFill, onExit }) {
  if (!session) return null

  const { queue, index, flipped, done, score, group, direction = 'en-pl' } = session
  const total    = queue.length
  const progress = done ? 100 : (index / total) * 100

  if (done) return (
    <ResultScreen session={session} onRetry={onRetry} onRetryFill={onRetryFill} onExit={onExit} />
  )

  const word = queue[index]

  // Etykiety przycisków zależne od kierunku
  const knewLabel  = direction === 'en-pl' ? 'Znam 🇵🇱' : 'Znam 🇬🇧'
  const didntLabel = direction === 'en-pl' ? 'Nie znam' : 'Nie znam'

  return (
    <div className="study">
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width:`${progress}%` }} />
      </div>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
        <span className="session-counter" style={{ margin:0 }}>{index + 1} / {total}</span>
        <span style={{ fontSize:'0.78rem', color:'var(--neon-green)' }}>✓ {score} poprawnie</span>
      </div>

      <FlashCard word={word} flipped={flipped} onFlip={onFlip} direction={direction} />

      <div className="tap-hint">
        {!flipped ? 'Dotknij kartę aby zobaczyć odpowiedź' : 'Czy znałeś to słówko?'}
      </div>

      {/* Przyciski 50/50 */}
      <div className={`answer-buttons test-buttons-half ${flipped ? 'visible' : ''}`}>
        <button className="ans-btn ans-again" onClick={() => onAnswer(false)}>
          <span style={{ fontSize:'1.1rem' }}>✕</span>
          <span className="ans-btn-label">{didntLabel}</span>
        </button>
        <button className="ans-btn ans-easy" onClick={() => onAnswer(true)}>
          <span style={{ fontSize:'1.1rem' }}>✓</span>
          <span className="ans-btn-label">{knewLabel}</span>
        </button>
      </div>
    </div>
  )
}
