/**
 * Modal wyboru kierunku nauki i trybu przed startem sesji.
 * Pojawia się gdy klikniesz "Ucz się" lub "Test" na karcie grupy.
 */
export default function DirectionPicker({ group, mode, onStart, onClose }) {
  const isTest  = mode === 'test'
  const isLearn = mode === 'learn'

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-sm" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">
            {isLearn ? '📖 Nauka' : '✏️ Test'} — {group.label}
          </span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body" style={{ gap: 10 }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
            Wybierz kierunek nauki:
          </p>

          <button
            className="direction-btn"
            onClick={() => onStart('en-pl')}
          >
            <div className="direction-flags">🇬🇧 → 🇵🇱</div>
            <div className="direction-label">Angielski → Polski</div>
            <div className="direction-sub">Widzisz angielskie, odgadujesz polskie</div>
          </button>

          <button
            className="direction-btn"
            onClick={() => onStart('pl-en')}
          >
            <div className="direction-flags">🇵🇱 → 🇬🇧</div>
            <div className="direction-label">Polski → Angielski</div>
            <div className="direction-sub">Widzisz polskie, odgadujesz angielskie</div>
          </button>
        </div>
      </div>
    </div>
  )
}
