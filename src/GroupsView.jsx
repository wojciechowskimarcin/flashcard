import { useState, useMemo } from 'react'
import { makeGroups } from './groups.js'

const AUTO_SIZES = [10, 20, 30, 50, 100]

export default function GroupsView({ words, customGroups, direction, groupTabFirst, onLearn, onTest, onFill }) {
  const [tab, setTab]   = useState(groupTabFirst || 'auto')
  const [size, setSize] = useState(20)

  const autoGroups = useMemo(() => makeGroups(words, size), [words, size])

  const resolvedCustom = useMemo(() =>
    customGroups
      .map(g => ({
        id:    `custom_${g.id}`,
        label: g.name,
        size:  g.wordIds.length,
        range: `${g.wordIds.length} wybranych`,
        words: g.wordIds.map(id => words.find(w => w.id === id)).filter(Boolean),
      }))
      .filter(g => g.words.length > 0)
  , [customGroups, words])

  const displayGroups = tab === 'custom' ? resolvedCustom : autoGroups

  const hasFillable = (group) => group.words.some(w => w.s1_en || w.s2_en)

  return (
    <div className="groups-list">
      {/* Zakładki: Moje / Auto */}
      <div className="size-toggle" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {groupTabFirst === 'custom'
          ? <>
              <button className={`size-btn ${tab==='custom' ? 'active':''}`} onClick={() => setTab('custom')}>
                📂 Moje grupy
              </button>
              <button className={`size-btn ${tab==='auto' ? 'active':''}`} onClick={() => setTab('auto')}>
                🔄 Automatyczne
              </button>
            </>
          : <>
              <button className={`size-btn ${tab==='auto' ? 'active':''}`} onClick={() => setTab('auto')}>
                🔄 Automatyczne
              </button>
              <button className={`size-btn ${tab==='custom' ? 'active':''}`} onClick={() => setTab('custom')}>
                📂 Moje grupy
              </button>
            </>
        }
      </div>

      {/* Wybór rozmiaru auto-grup */}
      {tab === 'auto' && (
        <div className="size-picker-row">
          {AUTO_SIZES.map(s => (
            <button
              key={s}
              className={`size-chip ${size === s ? 'active' : ''}`}
              onClick={() => setSize(s)}
            >
              po {s}
            </button>
          ))}
        </div>
      )}

      <div className="section-hint">
        {tab === 'custom'
          ? 'Grupy niestandardowe · zarządzaj w ⚙️ → Grupy'
          : `${autoGroups.length} grup po ${size} słówek`}
      </div>

      {/* Wskaźnik aktywnego kierunku */}
      <div className="direction-indicator">
        <span className="direction-indicator-icon">
          {direction === 'en-pl' ? '🇬🇧→🇵🇱' : '🇵🇱→🇬🇧'}
        </span>
        <span className="direction-indicator-text">
          {direction === 'en-pl'
            ? 'Angielski → Polski (zmień w ⊕ u góry)'
            : 'Polski → Angielski (zmień w ⊕ u góry)'}
        </span>
      </div>

      {displayGroups.length === 0 && (
        <div className="admin-empty" style={{ padding: '2.5rem 0' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>📂</div>
          {tab === 'custom'
            ? <><p>Brak grup niestandardowych.</p>
                <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:6 }}>
                  Wejdź w ⚙️ → Grupy aby utworzyć.
                </p></>
            : <p>Brak słówek.</p>
          }
        </div>
      )}

      {displayGroups.map((group, i) => (
        <div key={group.id} className="group-card">
          <div className="group-card-header">
            <div>
              <div className="group-title">{group.label}</div>
              <div className="group-range">{group.range} · {group.size} kart</div>
            </div>
            <div className="group-num">#{i + 1}</div>
          </div>

          <div className="group-preview">
            {group.words.slice(0, 3).map(w => (
              <span key={w.id} className="group-preview-word">{w.en}</span>
            ))}
            {group.words.length > 3 && (
              <span className="group-preview-more">+{group.words.length - 3}</span>
            )}
          </div>

          {/* Przyciski akcji — 3 kolumny */}
          <div className="group-actions group-actions-3">
            <button className="group-btn group-btn-learn" onClick={() => onLearn(group)}>
              📖 Ucz się
            </button>
            <button className="group-btn group-btn-test" onClick={() => onTest(group)}>
              ✏️ Test
            </button>
            <button
              className={`group-btn group-btn-fill ${!hasFillable(group) ? 'disabled' : ''}`}
              onClick={() => hasFillable(group) && onFill(group)}
              title={hasFillable(group) ? 'Test ze zdań' : 'Brak zdań w tej grupie'}
            >
              🧩 Zdania
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
