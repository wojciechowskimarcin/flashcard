import { useState } from 'react'
import { GROUPS_20, GROUPS_10 } from './groups.js'

/**
 * Lista grup — wybór rozmiaru (10/20) i startu nauki/testu.
 */
export default function GroupsView({ onLearn, onTest }) {
  const [tab, setTab] = useState(20) // 20 | 10
  const groups = tab === 20 ? GROUPS_20 : GROUPS_10

  return (
    <div className="groups-list">
      {/* Przełącznik rozmiaru */}
      <div className="size-toggle">
        <button
          className={`size-btn ${tab === 20 ? 'active' : ''}`}
          onClick={() => setTab(20)}
        >
          Grupy po 20
        </button>
        <button
          className={`size-btn ${tab === 10 ? 'active' : ''}`}
          onClick={() => setTab(10)}
        >
          Grupy po 10
        </button>
      </div>

      <div className="section-hint">
        Wybierz grupę → ucz się → przetestuj się
      </div>

      {/* Karty grup */}
      {groups.map((group, i) => (
        <div key={group.id} className="group-card">
          <div className="group-card-header">
            <div>
              <div className="group-title">{group.label}</div>
              <div className="group-range">słówka {group.range} · {group.size} kart</div>
            </div>
            <div className="group-num">#{i + 1}</div>
          </div>

          {/* Podgląd 3 słówek */}
          <div className="group-preview">
            {group.words.slice(0, 3).map(w => (
              <span key={w.id} className="group-preview-word">{w.en}</span>
            ))}
            {group.words.length > 3 && (
              <span className="group-preview-more">+{group.words.length - 3}</span>
            )}
          </div>

          <div className="group-actions">
            <button
              className="group-btn group-btn-learn"
              onClick={() => onLearn(group)}
            >
              📖 Ucz się
            </button>
            <button
              className="group-btn group-btn-test"
              onClick={() => onTest(group)}
            >
              ✏️ Test
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
