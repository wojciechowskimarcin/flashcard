import { useState, useMemo } from 'react'
import AdminGroups from './AdminGroups.jsx'

const EMPTY = { en:'', pl:'', s1_en:'', s1_pl:'', s2_en:'', s2_pl:'' }

function WordModal({ word, onSave, onClose }) {
  const [form, setForm] = useState(word ? { ...word } : { ...EMPTY })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const isValid = form.en.trim() && form.pl.trim()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{word ? '✏️ Edytuj słówko' : '➕ Nowe słówko'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="admin-row2">
            <div className="admin-field">
              <label className="admin-label">🇬🇧 Angielski *</label>
              <input className="input" value={form.en} onChange={e => set('en', e.target.value)} placeholder="np. astonish" />
            </div>
            <div className="admin-field">
              <label className="admin-label">🇵🇱 Polski *</label>
              <input className="input" value={form.pl} onChange={e => set('pl', e.target.value)} placeholder="np. zadziwić" />
            </div>
          </div>
          <div className="admin-section-label">Przykład 1</div>
          <div className="admin-field">
            <label className="admin-label">Zdanie EN (użyj **słowo** do wyróżnienia)</label>
            <input className="input" value={form.s1_en} onChange={e => set('s1_en', e.target.value)} placeholder="The trick **astonished** everyone." />
          </div>
          <div className="admin-field">
            <label className="admin-label">Tłumaczenie PL</label>
            <input className="input" value={form.s1_pl} onChange={e => set('s1_pl', e.target.value)} placeholder="Sztuczka **zaskoczyła** wszystkich." />
          </div>
          <div className="admin-section-label">Przykład 2</div>
          <div className="admin-field">
            <label className="admin-label">Zdanie EN</label>
            <input className="input" value={form.s2_en} onChange={e => set('s2_en', e.target.value)} placeholder="It never fails to **astonish** me." />
          </div>
          <div className="admin-field">
            <label className="admin-label">Tłumaczenie PL</label>
            <input className="input" value={form.s2_pl} onChange={e => set('s2_pl', e.target.value)} placeholder="Nigdy nie przestaje mnie **zdumiewać**." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" style={{ flex:1 }} onClick={onClose}>Anuluj</button>
          <button
            className="start-btn" style={{ flex:2, padding:'13px' }}
            disabled={!isValid}
            onClick={() => isValid && onSave(form)}
          >
            {word ? 'Zapisz zmiany' : 'Dodaj słówko'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ConfirmModal({ message, onConfirm, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-sm" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">⚠️ Potwierdź</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', lineHeight:1.5 }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" style={{ flex:1 }} onClick={onClose}>Anuluj</button>
          <button className="btn-danger" style={{ flex:1, padding:'13px', borderRadius:'var(--radius-lg)' }} onClick={onConfirm}>Usuń</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminPanel({
  words, onAdd, onUpdate, onDelete, onResetWords,
  customGroups, onAddGroup, onUpdateGroup, onDeleteGroup,
  onLogout,
}) {
  const [tab, setTab]           = useState('words')
  const [search, setSearch]     = useState('')
  const [editWord, setEditWord] = useState(null)
  const [delWord,  setDelWord]  = useState(null)
  const [toast,    setToast]    = useState('')

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return words
    return words.filter(w =>
      w.en?.toLowerCase().includes(q) ||
      w.pl?.toLowerCase().includes(q) ||
      w.s1_en?.toLowerCase().includes(q) ||
      w.s1_pl?.toLowerCase().includes(q)
    )
  }, [words, search])

  return (
    <div className="admin-panel">
      {toast && <div className="admin-toast">{toast}</div>}

      {editWord && (
        <WordModal
          word={editWord === 'new' ? null : editWord}
          onSave={form => {
            if (editWord === 'new') { onAdd(form); showToast('✓ Słówko dodane') }
            else { onUpdate(editWord.id, form); showToast('✓ Zaktualizowano') }
            setEditWord(null)
          }}
          onClose={() => setEditWord(null)}
        />
      )}
      {delWord && (
        <ConfirmModal
          message={`Usunąć słówko „${delWord.en}" (${delWord.pl})?`}
          onConfirm={() => { onDelete(delWord.id); showToast('✓ Usunięto'); setDelWord(null) }}
          onClose={() => setDelWord(null)}
        />
      )}

      {/* Nagłówek */}
      <div className="admin-header">
        <div>
          <div className="admin-header-title">Panel admina</div>
          <div className="admin-header-sub">{words.length} słówek · {customGroups.length} grup</div>
        </div>
        <button className="icon-btn" onClick={onLogout} title="Wyloguj">🚪</button>
      </div>

      {/* Zakładki — teraz 3 */}
      <div className="admin-tabs">
        <button className={`admin-tab ${tab==='words'  ? 'active':''}`} onClick={() => setTab('words')}>📝 Słówka</button>
        <button className={`admin-tab ${tab==='groups' ? 'active':''}`} onClick={() => setTab('groups')}>📂 Grupy</button>
        <button className={`admin-tab ${tab==='auto'   ? 'active':''}`} onClick={() => setTab('auto')}>🔄 Auto</button>
      </div>

      {/* ── SŁÓWKA ─────────────────────────────────────────────────────── */}
      {tab === 'words' && (
        <div className="admin-content">
          <div className="admin-search-row">
            <div className="admin-search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="input admin-search-input" type="search"
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Szukaj po angielsku lub polsku..."
              />
              {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
            </div>
            <button className="admin-add-btn" onClick={() => setEditWord('new')} title="Dodaj">＋</button>
          </div>

          <div className="admin-results-count">
            {search ? `Znaleziono: ${filtered.length} z ${words.length}` : `Słówek: ${words.length}`}
          </div>

          <div className="admin-word-list">
            {filtered.length === 0 && <div className="admin-empty">Brak wyników dla „{search}"</div>}
            {filtered.map(w => (
              <div key={w.id} className="admin-word-item">
                <div className="admin-word-main">
                  <span className="admin-word-en">{w.en}</span>
                  <span className="admin-word-arr">→</span>
                  <span className="admin-word-pl">{w.pl}</span>
                </div>
                {w.s1_en && (
                  <div className="admin-word-preview">
                    {w.s1_en.replace(/\*\*(.*?)\*\*/g, '$1').substring(0, 65)}{w.s1_en.length > 65 ? '…' : ''}
                  </div>
                )}
                <div className="admin-word-actions">
                  <button className="admin-action-btn edit" onClick={() => setEditWord(w)}>✏️ Edytuj</button>
                  <button className="admin-action-btn del"  onClick={() => setDelWord(w)}>🗑 Usuń</button>
                </div>
              </div>
            ))}
          </div>

          <button className="btn-danger" style={{ marginTop:12 }}
            onClick={() => {
              if (window.confirm('Przywrócić domyślne 134 słówka? Własne zmiany zostaną utracone.')) {
                onResetWords(); showToast('✓ Przywrócono domyślne')
              }
            }}>
            ↺ Przywróć domyślne słówka
          </button>
        </div>
      )}

      {/* ── GRUPY NIESTANDARDOWE ─────────────────────────────────────── */}
      {tab === 'groups' && (
        <AdminGroups
          allWords={words}
          customGroups={customGroups}
          onAdd={onAddGroup}
          onUpdate={onUpdateGroup}
          onDelete={onDeleteGroup}
        />
      )}

      {/* ── AUTO-GRUPY (podgląd) ─────────────────────────────────────── */}
      {tab === 'auto' && (
        <div className="admin-content">
          <div className="admin-groups-info">
            Grupy auto generowane z kolejności słówek. Widoczne w zakładce Grupy aplikacji.
          </div>
          {[20, 10].map(size => {
            const gs = []
            for (let i = 0; i < words.length; i += size)
              gs.push({ n: gs.length + 1, slice: words.slice(i, i + size) })
            return (
              <div key={size}>
                <div className="admin-section-label" style={{ marginTop:12 }}>
                  Grupy po {size} ({gs.length} grup)
                </div>
                {gs.map(g => (
                  <div key={g.n} className="admin-group-card">
                    <div className="admin-group-header">
                      <span className="admin-group-title">Grupa {g.n}</span>
                      <span className="admin-group-count">{g.slice.length} słówek</span>
                    </div>
                    <div className="admin-group-words">
                      {g.slice.map(w => <span key={w.id} className="admin-group-word">{w.en}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
