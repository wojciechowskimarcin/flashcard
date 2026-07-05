import { QUALITY } from './sm2.js'
import FlashCard from './FlashCard.jsx'

export default function StudyView({ session, onFlip, onAnswer, onEnd }) {
  if (!session) return null

  if (session.done) {
    return (
      <div className="done-screen">
        <div className="done-emoji">🎉</div>
        <div className="done-title">Sesja ukończona!</div>
        <p className="done-sub">
          Powtórzyłeś {session.queue.length} kart.{'\n'}
          Wróć jutro po nowe powtórki.
        </p>
        <div className="done-stats">
          <div className="done-stat">
            <div className="done-stat-val" style={{ color: 'var(--neon-green)' }}>{session.queue.length}</div>
            <div className="done-stat-label">Kart</div>
          </div>
          <div className="done-stat">
            <div className="done-stat-val" style={{ color: 'var(--neon-primary)' }}>✓</div>
            <div className="done-stat-label">Gotowe</div>
          </div>
          <div className="done-stat">
            <div className="done-stat-val" style={{ color: 'var(--neon-amber)' }}>+XP</div>
            <div className="done-stat-label">Postęp</div>
          </div>
        </div>
        <button className="start-btn" onClick={onEnd} style={{ marginTop: 8 }}>
          Wróć do domu
        </button>
      </div>
    )
  }

  const card     = session.queue[session.index]
  const total    = session.queue.length
  const progress = (session.index / total) * 100
  const flipped  = session.flipped

  const easeLabel = (ef) => {
    if (ef >= 2.8) return ''
    if (ef >= 2.2) return '·'
    if (ef >= 1.6) return '··'
    return '···'
  }

  return (
    <div className="study">
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="session-counter">{session.index + 1} / {total}</div>

      <FlashCard
        word={card.word}
        flipped={flipped}
        onFlip={onFlip}
        easeLabel={easeLabel(card.easeFactor)}
      />

      <div className="tap-hint">
        {!flipped ? 'Dotknij kartę aby zobaczyć odpowiedź' : 'Jak Ci poszło?'}
      </div>

      <div className={`answer-buttons ${flipped ? 'visible' : ''}`}>
        <button className="ans-btn ans-again" onClick={() => onAnswer(QUALITY.AGAIN)}>
          ✕<span className="ans-btn-label">Nie pamiętam</span>
        </button>
        <button className="ans-btn ans-hard" onClick={() => onAnswer(QUALITY.HARD)}>
          △<span className="ans-btn-label">Trudne</span>
        </button>
        <button className="ans-btn ans-easy" onClick={() => onAnswer(QUALITY.EASY)}>
          ✓<span className="ans-btn-label">Łatwe</span>
        </button>
      </div>
    </div>
  )
}
