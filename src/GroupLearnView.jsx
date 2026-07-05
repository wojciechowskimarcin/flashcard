/**
 * Tryb nauki grupy — fiszki bez punktacji.
 * Każdą kartę widzisz raz, po odwróceniu → "Dalej".
 */
export default function GroupLearnView({ session, onFlip, onNext, onExit }) {
  if (!session) return null

  const { queue, index, flipped, done, group } = session
  const total    = queue.length
  const progress = (index / total) * 100

  // Ekran ukończenia nauki
  if (done) {
    return (
      <div className="done-screen">
        <div className="done-emoji">📖</div>
        <div className="done-title" style={{ fontSize: '1.3rem' }}>
          Nauka ukończona!
        </div>
        <p className="done-sub">
          Przejrzałeś wszystkie {total} słówka z grupy{'\n'}
          <strong style={{ color: 'var(--neon-primary)' }}>{group.label}</strong>.{'\n'}
          Czas na test?
        </p>
        <button className="start-btn" onClick={onExit} style={{ width: '100%', marginTop: 8 }}>
          Wróć do grup
        </button>
      </div>
    )
  }

  const card = queue[index]

  return (
    <div className="study">
      {/* Pasek postępu */}
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="session-counter">{index + 1} / {total}</div>

      {/* Karta */}
      <div
        className="card-container"
        onClick={!flipped ? onFlip : undefined}
      >
        <div className={`card ${flipped ? 'flipped' : ''}`}>
          <div className="card-face front">
            <span className="card-lang">🇬🇧 angielski</span>
            <span className="card-word">{card.en}</span>
            <span className="card-hint">
              <span>👆</span> dotknij aby odkryć
            </span>
          </div>
          <div className="card-face back">
            <span className="card-lang">🇵🇱 polski</span>
            <span className="card-word">{card.pl}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {card.en}
            </span>
          </div>
        </div>
      </div>

      <div className="tap-hint">
        {!flipped ? 'Dotknij kartę aby zobaczyć tłumaczenie' : ''}
      </div>

      {/* Tylko jeden przycisk — Dalej */}
      <div style={{ display: flipped ? 'block' : 'none' }}>
        <button className="start-btn" onClick={onNext}>
          {index + 1 < total ? 'Dalej →' : 'Zakończ naukę'}
        </button>
      </div>
    </div>
  )
}
