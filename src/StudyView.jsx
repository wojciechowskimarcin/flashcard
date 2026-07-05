import { QUALITY } from './sm2.js'

export default function StudyView({ session, onFlip, onAnswer, onEnd }) {
  if (!session) return null

  // Sesja zakończona
  if (session.done) {
    const total  = session.queue.length
    const again  = session.queue.filter((_, i) => i < session.index).length  // uproszczenie
    return (
      <div className="done-screen">
        <div className="done-emoji">🎉</div>
        <div className="done-title">Sesja ukończona!</div>
        <p className="done-sub">
          Powtórzyłeś {total} kart.{'\n'}
          Wróć jutro po nowe powtórki.
        </p>

        <div className="done-stats">
          <div className="done-stat">
            <div className="done-stat-val" style={{ color: 'var(--neon-green)' }}>{total}</div>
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
  const current  = session.index + 1
  const progress = (session.index / total) * 100
  const flipped  = session.flipped

  // Wskaźnik trudności karty
  const easeLabel = (ef) => {
    if (ef >= 2.8) return ''
    if (ef >= 2.2) return '·'
    if (ef >= 1.6) return '··'
    return '···'
  }

  return (
    <div className="study">
      {/* Pasek postępu sesji */}
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="session-counter">{current} / {total}</div>

      {/* Karta */}
      <div className="card-container" onClick={!flipped ? onFlip : undefined}>
        <div className={`card ${flipped ? 'flipped' : ''}`}>
          {/* Przód — angielski */}
          <div className="card-face front">
            {easeLabel(card.easeFactor) && (
              <span className="card-ease" title="Trudność">
                {easeLabel(card.easeFactor)}
              </span>
            )}
            <span className="card-lang">🇬🇧 angielski</span>
            <span className="card-word">{card.word.en}</span>
            <span className="card-hint">
              <span>👆</span> dotknij aby odkryć
            </span>
          </div>

          {/* Tył — polski */}
          <div className="card-face back">
            <span className="card-lang">🇵🇱 polski</span>
            <span className="card-word">{card.word.pl}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {card.word.en}
            </span>
          </div>
        </div>
      </div>

      {/* Wskazówka / przyciski */}
      <div className="tap-hint">
        {!flipped ? 'Dotknij kartę aby zobaczyć odpowiedź' : 'Jak Ci poszło?'}
      </div>

      <div className={`answer-buttons ${flipped ? 'visible' : ''}`}>
        <button
          className="ans-btn ans-again"
          onClick={() => onAnswer(QUALITY.AGAIN)}
        >
          ✕
          <span className="ans-btn-label">Nie pamiętam</span>
        </button>
        <button
          className="ans-btn ans-hard"
          onClick={() => onAnswer(QUALITY.HARD)}
        >
          △
          <span className="ans-btn-label">Trudne</span>
        </button>
        <button
          className="ans-btn ans-easy"
          onClick={() => onAnswer(QUALITY.EASY)}
        >
          ✓
          <span className="ans-btn-label">Łatwe</span>
        </button>
      </div>
    </div>
  )
}
