import FlashCard from './FlashCard.jsx'

export default function GroupLearnView({ session, onFlip, onNext, onExit }) {
  if (!session) return null

  const { queue, index, flipped, done, group } = session
  const total    = queue.length
  const progress = (index / total) * 100

  if (done) {
    return (
      <div className="done-screen">
        <div className="done-emoji">📖</div>
        <div className="done-title" style={{ fontSize: '1.3rem' }}>Nauka ukończona!</div>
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

  const word = queue[index]

  return (
    <div className="study">
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="session-counter">{index + 1} / {total}</div>

      <FlashCard
        word={word}
        flipped={flipped}
        onFlip={onFlip}
      />

      <div className="tap-hint">
        {!flipped ? 'Dotknij kartę aby zobaczyć tłumaczenie' : ''}
      </div>

      {flipped && (
        <button className="start-btn" onClick={onNext}>
          {index + 1 < total ? 'Dalej →' : 'Zakończ naukę'}
        </button>
      )}
    </div>
  )
}
