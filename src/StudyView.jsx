import { QUALITY } from './sm2.js'
import SentenceBlock from './SentenceBlock.jsx'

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
            <div className="done-stat-val" style={{ color: 'var(--neon-green)' }}>
              {session.queue.length}
            </div>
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
  const word     = card.word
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

      <div
        className="card-container"
        onClick={!flipped ? onFlip : undefined}
        style={{ minHeight: flipped ? 'auto' : undefined }}
      >
        <div className={`card ${flipped ? 'flipped' : ''}`}
          style={{ position: flipped ? 'relative' : undefined }}>

          {/* Przód — angielski */}
          <div className="card-face front"
            style={{ position: flipped ? 'absolute' : 'relative' }}>
            {easeLabel(card.easeFactor) && (
              <span className="card-ease">{easeLabel(card.easeFactor)}</span>
            )}
            <span className="card-lang">🇬🇧 angielski</span>
            <span className="card-word">{word.en}</span>
            <span className="card-hint"><span>👆</span> dotknij aby odkryć</span>
          </div>

          {/* Tył — polski + zdania */}
          <div className="card-face back"
            style={{
              position: flipped ? 'relative' : 'absolute',
              transform: flipped ? 'none' : 'rotateY(180deg)',
              overflowY: 'auto',
              maxHeight: '65vh',
              padding: '20px 18px',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              gap: 8,
            }}>
            <span className="card-lang">🇵🇱 polski</span>
            <span className="card-word" style={{ marginBottom: 4 }}>{word.pl}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{word.en}</span>
            <SentenceBlock word={word} />
          </div>
        </div>
      </div>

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
