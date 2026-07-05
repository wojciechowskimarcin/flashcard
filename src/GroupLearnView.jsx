import SentenceBlock from './SentenceBlock.jsx'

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
              maxHeight: '60vh',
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
        {!flipped ? 'Dotknij kartę aby zobaczyć tłumaczenie' : ''}
      </div>

      <div style={{ display: flipped ? 'block' : 'none' }}>
        <button className="start-btn" onClick={onNext}>
          {index + 1 < total ? 'Dalej →' : 'Zakończ naukę'}
        </button>
      </div>
    </div>
  )
}
