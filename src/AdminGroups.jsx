import { useState, useMemo } from 'react'

/* ── Modal tworzenia / edycji grupy ─────────────────────────────────────── */
function GroupModal({ group, allWords, onSave, onClose }) {
  const [name, setName]       = useState(group?.name ?? '')
  const [selected, setSelected] = useState(new Set(group?.wordIds ?? []))
  const [search, setSearch]   = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return allWords
    return allWords.filter(w =>
      w.en?.toLowerCase().includes(q) || w.pl?.toLowerCase().includes(q)
    )
  }, [allWords, search])

  const toggle = (id) => setSelected(prev => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  const selectAll  = () => setSelected(new Set(filtered.map(w => w.id)))
  const clearAll   = () => setSelected(new Set())
  const isValid    = name.trim() && selected.size > 0

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-tall" onClick={e => e.stopPropagation()}>

        {/* Nagłówek */}
        <div className="modal-header">
          <span className="modal-title">
            {group ? '✏️ Edytuj grupę' : '➕ Nowa grupa'}
          </span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Nazwa grupy */}
          <div className="admin-field">
            <label className="admin-label">Nazwa grupy *</label>
            <input
              className="input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="np. Czasowniki nieregularne"
              autoFocus
            />
          </div>

          {/* Licznik + wyszukiwarka */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <span className="admin-section-label">
              Słówka w grupie: <span style={{ color: 'var(--neon-primary)', fontWeight: 700 }}>{selected.size}</span> / {allWords.length}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="word-pick-btn" onClick={selectAll} title="Zaznacz widoczne">✓ Wszystkie</button>
              <button className="word-pick-btn red" onClick={clearAll} title="Odznacz wszystkie">✕ Wyczyść</button>
            </div>
          </div>

          {/* Wyszukiwarka */}
          <div className="admin-search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="input admin-search-input"
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filtruj słówka..."
            />
            {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
          </div>

          {/* Lista słówek z checkboxami */}
          <div className="word-picker-list">
            {filtered.length === 0 && (
              <div className="admin-empty">Brak wyników dla „{search}"</div>
            )}
            {filtered.map(w => {
              const checked = selected.has(w.id)
              return (
                <label key={w.id} className={`word-pick-row ${checked ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    className="word-pick-check"
                    checked={checked}
                    onChange={() => toggle(w.id)}
                  />
                  <div className="word-pick-content">
                    <span className="word-pick-en">{w.en}</span>
                    <span className="word-pick-sep">→</span>
                    <span className="word-pick-pl">{w.pl}</span>
                  </div>
                </label>
              )
            })}
          </div>
        </div>

        {/* Stopka */}
        <div className="modal-footer">
          <button className="btn-secondary" style={{ flex: 1 }} onClick={onClose}>Anuluj</button>
          <button
            className="start-btn"
            style={{ flex: 2, padding: '13px' }}
            disabled={!isValid}
            onClick={() => isValid && onSave({ name: name.trim(), wordIds: [...selected] })}
          >
            {selected.size > 0 ? `${group ? 'Zapisz' : 'Utwórz'} (${selected.size} słówek)` : 'Wybierz słówka'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Zakładka grup w panelu admina ──────────────────────────────────────── */
export default function AdminGroups({ allWords, customGroups, onAdd, onUpdate, onDelete }) {
  const [editGroup, setEditGroup] = useState(null)   // null | 'new' | group obj
  const [delGroup,  setDelGroup]  = useState(null)
  const [toast, setToast]         = useState('')
  const [expandedId, setExpanded] = useState(null)

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  // Rozwiń słówka grupy z allWords
  const resolveWords = (group) =>
    group.wordIds
      .map(id => allWords.find(w => w.id === id))
      .filter(Boolean)

  return (
    <div className="admin-content">
      {/* Toast */}
      {toast && <div className="admin-toast">{toast}</div>}

      {/* Modals */}
      {editGroup && (
        <GroupModal
          group={editGroup === 'new' ? null : editGroup}
          allWords={allWords}
          onSave={(data) => {
            if (editGroup === 'new') {
              onAdd(data.name, data.wordIds)
              showToast('✓ Grupa utworzona')
            } else {
              onUpdate(editGroup.id, data)
              showToast('✓ Grupa zaktualizowana')
            }
            setEditGroup(null)
          }}
          onClose={() => setEditGroup(null)}
        />
      )}

      {delGroup && (
        <div className="modal-overlay" onClick={() => setDelGroup(null)}>
          <div className="modal-box modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">⚠️ Usuń grupę</span>
              <button className="modal-close" onClick={() => setDelGroup(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Usunąć grupę <strong style={{ color: 'var(--text-primary)' }}>„{delGroup.name}"</strong>?
                <br />Słówka pozostają — usuwana jest tylko grupa.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setDelGroup(null)}>Anuluj</button>
              <button
                className="btn-danger"
                style={{ flex: 1, padding: '13px', borderRadius: 'var(--radius-lg)' }}
                onClick={() => { onDelete(delGroup.id); showToast('✓ Grupa usunięta'); setDelGroup(null) }}
              >
                Usuń
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Przycisk dodaj */}
      <button className="start-btn" onClick={() => setEditGroup('new')}>
        ＋ Utwórz nową grupę
      </button>

      {customGroups.length === 0 && (
        <div className="admin-empty" style={{ padding: '2rem 0' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>📂</div>
          <p>Brak grup niestandardowych.</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Kliknij „Utwórz nową grupę" aby zacząć.
          </p>
        </div>
      )}

      {/* Lista grup */}
      {customGroups.map(group => {
        const words = resolveWords(group)
        const isExpanded = expandedId === group.id

        return (
          <div key={group.id} className="admin-group-card">
            {/* Nagłówek grupy */}
            <div className="admin-group-header">
              <button
                className="admin-group-toggle"
                onClick={() => setExpanded(isExpanded ? null : group.id)}
              >
                <span className="admin-group-title">{group.name}</span>
                <span className="admin-group-count">{words.length} słówek</span>
                <span className="admin-group-chevron">{isExpanded ? '▲' : '▼'}</span>
              </button>
            </div>

            {/* Podgląd — zawsze widoczny */}
            <div className="admin-group-words">
              {words.slice(0, isExpanded ? words.length : 5).map(w => (
                <span key={w.id} className="admin-group-word">{w.en}</span>
              ))}
              {!isExpanded && words.length > 5 && (
                <span
                  className="admin-group-word"
                  style={{ cursor: 'pointer', color: 'var(--neon-primary)', borderColor: 'rgba(167,139,250,0.3)' }}
                  onClick={() => setExpanded(group.id)}
                >
                  +{words.length - 5} więcej…
                </span>
              )}
            </div>

            {/* Rozwinięta lista */}
            {isExpanded && (
              <div className="admin-group-expanded">
                {words.map((w, i) => (
                  <div key={w.id} className="admin-group-word-row">
                    <span className="admin-group-word-num">{i + 1}.</span>
                    <span className="admin-group-word-en">{w.en}</span>
                    <span className="admin-group-word-sep">→</span>
                    <span className="admin-group-word-pl">{w.pl}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Akcje */}
            <div className="admin-word-actions" style={{ marginTop: 8 }}>
              <button
                className="admin-action-btn edit"
                onClick={() => setEditGroup(group)}
              >
                ✏️ Edytuj
              </button>
              <button
                className="admin-action-btn del"
                onClick={() => setDelGroup(group)}
              >
                🗑 Usuń
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
