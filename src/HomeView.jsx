export default function HomeView({ stats, dueCards, cards, onStart }) {
  const total   = stats.total
  const mature  = stats.mature
  const learning= stats.learning
  const newCount= stats.newCards
  const due     = dueCards.length
  const pct = (n) => total ? Math.round(n / total * 100) : 0

  // Podgląd: pierwsze 8 słówek posortowanych — nowe pierwsze
  const preview = [...cards]
    .sort((a, b) => a.repetitions - b.repetitions)
    .slice(0, 8)

  const statusColor = (card) => {
    if (card.repetitions === 0) return 'var(--text-muted)'
    if (card.interval < 7)     return 'var(--neon-amber)'
    return 'var(--neon-green)'
  }

  return (
    <div className="home">
      {/* KPI */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-val" style={{ color: 'var(--neon-red)' }}>{due}</div>
          <div className="kpi-label">Do powtórki</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-val" style={{ color: 'var(--neon-primary)' }}>
            {stats.streak}
          </div>
          <div className="kpi-label">Dni z rzędu</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-val" style={{ color: 'var(--neon-green)' }}>
            {stats.accuracy !== null ? `${stats.accuracy}%` : '—'}
          </div>
          <div className="kpi-label">Skuteczność</div>
        </div>
      </div>

      {/* Start button */}
      <button
        className={`start-btn ${due === 0 ? 'disabled' : ''}`}
        onClick={due > 0 ? onStart : undefined}
      >
        {due > 0 ? `Ucz się — ${Math.min(due, 20)} kart` : 'Brak kart na dziś 🎉'}
      </button>
      {due > 20 && (
        <p className="due-label">+{due - 20} kart czeka na jutro</p>
      )}

      {/* Postęp */}
      <div className="progress-section">
        <div className="progress-title">Postęp nauki</div>
        <div className="progress-bars">
          <div className="progress-row">
            <span className="progress-row-label">Nowe</span>
            <div className="progress-bar-track">
              <div className="progress-bar-fill"
                style={{ width: `${pct(newCount)}%`, background: 'var(--text-muted)' }} />
            </div>
            <span className="progress-count">{newCount}</span>
          </div>
          <div className="progress-row">
            <span className="progress-row-label">Uczę się</span>
            <div className="progress-bar-track">
              <div className="progress-bar-fill"
                style={{ width: `${pct(learning)}%`, background: 'var(--neon-amber)' }} />
            </div>
            <span className="progress-count">{learning}</span>
          </div>
          <div className="progress-row">
            <span className="progress-row-label">Dojrzałe</span>
            <div className="progress-bar-track">
              <div className="progress-bar-fill"
                style={{ width: `${pct(mature)}%`, background: 'var(--neon-green)' }} />
            </div>
            <span className="progress-count">{mature}</span>
          </div>
        </div>
      </div>

      {/* Podgląd słówek */}
      <div className="word-list">
        <div className="word-list-header">Słownictwo ({total})</div>
        {preview.map(card => (
          <div key={card.word.id} className="word-item">
            <div>
              <div className="word-en">{card.word.en}</div>
              <div className="word-pl">{card.word.pl}</div>
            </div>
            <div className="word-status"
              style={{ background: statusColor(card) }} />
          </div>
        ))}
        {total > 8 && (
          <div className="word-item" style={{ justifyContent: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              +{total - 8} więcej słówek
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
