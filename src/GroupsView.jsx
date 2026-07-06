import { useState, useMemo } from 'react'
import { makeGroups } from './groups.js'
import { loadCustomGroups } from './useAdmin.js'

export default function GroupsView({ words, customGroups, onLearn, onTest }) {
  const [tab, setTab] = useState('custom') // 'custom' | '20' | '10'

  const autoGroups20 = useMemo(() => makeGroups(words, 20), [words])
  const autoGroups10 = useMemo(() => makeGroups(words, 10), [words])

  // Rozwiń słówka grup niestandardowych
  const resolvedCustom = useMemo(() =>
    customGroups.map(g => ({
      id:    `custom_${g.id}`,
      label: g.name,
      size:  g.wordIds.length,
      range: `${g.wordIds.length} wybranych`,
      words: g.wordIds.map(id => words.find(w => w.id === id)).filter(Boolean),
    })).filter(g => g.words.length > 0)
  , [customGroups, words])

  const displayGroups = tab === 'custom' ? resolvedCustom
    : tab === '20' ? autoGroups20
    : autoGroups10

  return (
    <div className="groups-list">
      {/* Przełącznik zakładek */}
      <div className="size-toggle" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <button className={`size-btn ${tab==='custom' ? 'active':''}`} onClick={() => setTab('custom')}>
          📂 Moje
        </button>
        <button className={`size-btn ${tab==='20' ? 'active':''}`} onClick={() => setTab('20')}>
          Po 20
        </button>
        <button className={`size-btn ${tab==='10' ? 'active':''}`} onClick={() => setTab('10')}>
          Po 10
        </button>
      </div>

      {tab === 'custom' && (
        <div className="section-hint">
          Grupy tworzone przez admina · zarządzaj w ⚙️ → Grupy
        </div>
      )}
      {tab !== 'custom' && (
        <div className="section-hint">Grupy auto generowane z listy słówek</div>
      )}

      {/* Pusta lista */}
      {displayGroups.length === 0 && (
        <div className="admin-empty" style={{ padding: '2.5rem 0' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>📂</div>
          {tab === 'custom'
            ? <><p>Brak grup niestandardowych.</p>
                <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:6 }}>
                  Wejdź w ⚙️ → Grupy aby utworzyć pierwszą grupę.
                </p></>
            : <p>Brak słówek.</p>
          }
        </div>
      )}

      {/* Karty grup */}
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
          <div className="group-actions">
            <button className="group-btn group-btn-learn" onClick={() => onLearn(group)}>📖 Ucz się</button>
            <button className="group-btn group-btn-test"  onClick={() => onTest(group)}>✏️ Test</button>
          </div>
        </div>
      ))}
    </div>
  )
}
