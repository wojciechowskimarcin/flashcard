export default function StatsView({ stats, cards, onReset }) {
  const { total, newCards, learning, mature, streak, accuracy } = stats

  // Buduj heat-map 28 ostatnich dni z historii
  const dayMap = {}
  cards.forEach(card => {
    if (card.lastReview) {
      const d = new Date(card.lastReview).toDateString()
      dayMap[d] = (dayMap[d] || 0) + 1
    }
  })

  const heatDays = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(Date.now() - (27 - i) * 86400000)
    const count = dayMap[d.toDateString()] || 0
    const level = count === 0 ? 0 : count < 5 ? 1 : count < 10 ? 2 : count < 20 ? 3 : 4
    return { level, count, label: d.toLocaleDateString('pl-PL', { day:'numeric', month:'short' }) }
  })

  // Okrąg dokładności
  const R = 44
  const circ = 2 * Math.PI * R
  const filled = accuracy !== null ? circ * (accuracy / 100) : 0

  // Rozkład kart
  const segments = [
    { label: 'Nowe',    val: newCards, color: 'var(--text-muted)' },
    { label: 'Uczę się',val: learning, color: 'var(--neon-amber)' },
    { label: 'Dojrzałe',val: mature,   color: 'var(--neon-green)' },
  ]

  return (
    <div className="stats">

      {/* Seria */}
      <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}>
        <span style={{ fontSize: '2.5rem' }}>🔥</span>
        <div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--neon-amber)' }}>
            {streak} {streak === 1 ? 'dzień' : streak < 5 ? 'dni' : 'dni'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {streak === 0 ? 'Zacznij serię — ucz się dziś!' : 'Seria nauki z rzędu'}
          </div>
        </div>
      </div>

      {/* Dokładność */}
      <div className="accuracy-ring-wrap">
        <svg width="110" height="110" className="ring-svg" viewBox="0 0 110 110">
          {/* Tło */}
          <circle cx="55" cy="55" r={R}
            fill="none" stroke="var(--bg-elevated)" strokeWidth="10" />
          {/* Wypełnienie */}
          <circle cx="55" cy="55" r={R}
            fill="none"
            stroke={accuracy === null ? 'var(--text-muted)' : accuracy >= 80 ? 'var(--neon-green)' : accuracy >= 60 ? 'var(--neon-amber)' : 'var(--neon-red)'}
            strokeWidth="10"
            strokeDasharray={`${filled} ${circ}`}
            strokeDashoffset="0"
            strokeLinecap="round"
            transform="rotate(-90 55 55)"
            style={{ transition: 'stroke-dasharray 0.8s ease' }}
          />
          <text x="55" y="55" textAnchor="middle" dominantBaseline="central"
            fill="var(--text-primary)" fontSize="18" fontWeight="700">
            {accuracy !== null ? `${accuracy}%` : '—'}
          </text>
        </svg>
        <div className="ring-info">
          <div className="ring-stat">
            <span className="ring-stat-val" style={{ color: 'var(--neon-primary)' }}>{total}</span>
            <span className="ring-stat-label">Wszystkich</span>
          </div>
          <div className="ring-stat">
            <span className="ring-stat-val" style={{ color: 'var(--neon-green)' }}>{mature}</span>
            <span className="ring-stat-label">Dojrzałych</span>
          </div>
          <div className="ring-stat">
            <span className="ring-stat-val" style={{ color: 'var(--neon-amber)' }}>{learning}</span>
            <span className="ring-stat-label">W nauce</span>
          </div>
        </div>
      </div>

      {/* Heat map */}
      <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px',
      }}>
        <div className="section-title" style={{ marginBottom: 12 }}>Aktywność — 28 dni</div>
        <div className="heat-grid">
          {heatDays.map((d, i) => (
            <div
              key={i}
              className={`heat-cell level-${d.level}`}
              title={`${d.label}: ${d.count} kart`}
            />
          ))}
        </div>
        <div style={{
          display: 'flex', gap: 6, alignItems: 'center', marginTop: 10,
          justifyContent: 'flex-end',
        }}>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Mniej</span>
          {[0,1,2,3,4].map(l => (
            <div key={l} className={`heat-cell level-${l}`}
              style={{ width: 10, height: 10, flexShrink: 0 }} />
          ))}
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Więcej</span>
        </div>
      </div>

      {/* Rozkład */}
      <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px',
      }}>
        <div className="section-title" style={{ marginBottom: 12 }}>Rozkład kart</div>
        {segments.map(seg => (
          <div key={seg.label} className="progress-row" style={{ marginBottom: 10 }}>
            <span className="progress-row-label">{seg.label}</span>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{
                width: `${total ? (seg.val / total * 100) : 0}%`,
                background: seg.color,
              }} />
            </div>
            <span className="progress-count">{seg.val}</span>
          </div>
        ))}
      </div>

      {/* Reset */}
      <button className="btn-danger" onClick={() => {
        if (window.confirm('Zresetować cały postęp? Tej akcji nie można cofnąć.')) {
          onReset()
        }
      }}>
        🗑 Zresetuj postęp
      </button>
    </div>
  )
}
