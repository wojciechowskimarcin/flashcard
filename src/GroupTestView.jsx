import { useState, useEffect } from 'react'
import Confetti from './Confetti.jsx'
import SentenceBlock from './SentenceBlock.jsx'

export default function GroupTestView({ session, onFlip, onAnswer, onRetry, onExit }) {
  const [showConfetti, setShowConfetti] = useState(false)
  const [confettiFired, setConfettiFired] = useState(false)

  if (!session) return null

  const { queue, index, flipped, done, score, answers, group } = session
  const total    = queue.length
  const progress = done ? 100 : (index / total) * 100
  const isPerfect = done && score === total

  useEffect(() => {
    if (isPerfect && !confettiFired) {
      setShowConfetti(true)
      setConfettiFired(true)
      setTimeout(() => setShowConfetti(false), 4500)
    }
  }, [isPerfect, confettiFired])

  if (done) {
    const pct   = Math.round(score / total * 100)
    const wrong = answers.filter(a => !a.correct)
    const scoreColor = pct === 100
      ? 'var(--neon-green)'
      : pct >= 70 ? 'var(--neon-amber)' : 'var(--neon-red)'

    return (
      <>
        {showConfetti && <Confetti />}
        <div className="result-screen">
          {isPerfect ? (
            <div className="perfect-badge">
              <div className="perfect-stars">⭐⭐⭐</div>
              <div className="perfect-text">GRATULACJE!</div>
              <div className="perfect-sub">
                Bezbłędny wynik — znasz wszystkie słówka z tej grupy!
              </div>
            </div>
          ) : (
            <div className="result-score-wrap">
              <div className="result-emoji">{pct >= 70 ? '💪' : '📚'}</div>
              <div className="result-fraction" style={{ color: scoreColor }}>
                {score}/{total}
              </div>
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
            <button className="btn-secondary" onClick={onExit}>Wróć do grup</button>
          </div>
        </div>
      </>
    )
  }

  const word = queue[index]

  return (
    <div className="study">
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
        <span className="session-counter" style={{ margin:0 }}>{index + 1} / {total}</span>
        <span style={{ fontSize:'0.78rem', color:'var(--neon-green)' }}>✓ {score} poprawnie</span>
      </div>

      <div
        className="card-container"
        onClick={!flipped ? onFlip : undefined}
      >
        <div className={`card ${flipped ? 'flipped' : ''}`}
          style={{ position: flipped ? 'relative' : undefined }}>

          <div className="card-face front"
            style={{ position: flipped ? 'absolute' : 'relative' }}>
            <span className="card-lang">🇬🇧 angielski</span>
            <span className="card-word">{word.en}</span>
            <span className="card-hint"><span>👆</span> dotknij aby odkryć</span>
          </div>

          <div className="card-face back"
            style={{
              position: flipped ? 'relative' : 'absolute',
              transform: flipped ? 'none' : 'rotateY(180deg)',
              overflowY: 'auto',
              maxHeight: '55vh',
              padding: '20px 18px',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              gap: 8,
            }}>
            <span className="card-lang">🇵🇱 polski</span>
            <span className="card-word" style={{ marginBottom: 4 }}>{word.pl}</span>
            <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{word.en}</span>
            <SentenceBlock word={word} />
          </div>
        </div>
      </div>

      <div className="tap-hint">
        {!flipped ? 'Dotknij kartę aby zobaczyć odpowiedź' : 'Czy znałeś to słówko?'}
      </div>

      <div className={`answer-buttons test-buttons ${flipped ? 'visible' : ''}`}>
        <button className="ans-btn ans-again" onClick={() => onAnswer(false)}>
          <span style={{ fontSize:'1.3rem' }}>✕</span>
          <span className="ans-btn-label">Nie znałem</span>
        </button>
        <button className="ans-btn ans-easy" style={{ gridColumn:'span 2' }} onClick={() => onAnswer(true)}>
          <span style={{ fontSize:'1.3rem' }}>✓</span>
          <span className="ans-btn-label">Znałem!</span>
        </button>
      </div>
    </div>
  )
}
