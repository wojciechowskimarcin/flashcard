import { useState, useMemo } from 'react'

// ── Pusty formularz słówka ────────────────────────────────────────────────────
const EMPTY = { en:'', pl:'', s1_en:'', s1_pl:'', s2_en:'', s2_pl:'' }

// ── Modal edycji / dodawania słówka ──────────────────────────────────────────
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
            <label className="admin-label">Zdanie angielskie (użyj **słowo** do wyróżnienia)</label>
            <input className="input" value={form.s1_en} onChange={e => set('s1_en', e.target.value)} placeholder="np. The trick managed to **astonish** everyone." />
          </div>
          <div className="admin-field">
            <label className="admin-label">Tłumaczenie polskie</label>
            <input className="input" value={form.s1_pl} onChange={e => set('s1_pl', e.target.value)} placeholder="np. Sztuczka zdołała **zadziwić** wszystkich." />
          </div>

          <div className="admin-section-label">Przykład 2</div>
          <div className="admin-field">
            <label className="admin-label">Zdanie angielskie</label>
            <input className="input" value={form.s2_en} onChange={e => set('s2_en', e.target.value)} placeholder="np. It never fails to **astonish** me." />
          </div>
          <div className="admin-field">
            <label className="admin-label">Tłumaczenie polskie</label>
            <input className="input" value={form.s2_pl} onChange={e => set('s2_pl', e.target.value)} placeholder="np. Nigdy nie przestaje mnie **zadziwić**." />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" style={{ flex:1 }} onClick={onClose}>Anuluj</button>
          <button
            className="start-btn"
            style={{ flex:2, padding:'13px' }}
            disabled={!isValid}
            onClick={() => { if (isValid) onSave(form) }}
          >
            {word ? 'Zapisz zmiany' : 'Dodaj słówko'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Modal potwierdzenia usunięcia ─────────────────────────────────────────────
function ConfirmModal({ message, onConfirm, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-sm" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">⚠️ Potwierdź</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" style={{ flex:1 }} onClick={onClose}>Anuluj</button>
          <button className="btn-danger" style={{ flex:1, padding:'13px', borderRadius:'var(--radius-lg)' }} onClick={onConfirm}>
            Usuń
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Główny panel ──────────────────────────────────────────────────────────────
export default function AdminPanel({ words, onAdd, onUpdate, onDelete, onResetWords, onLogout }) {
  const [tab, setTab]           = useState('words')      // 'words' | 'groups'
  const [search, setSearch]     = useState('')
  const [editWord, setEditWord] = useState(null)         // null | word obj | 'new'
  const [delWord, setDelWord]   = useState(null)         // word to delete
  const [toast, setToast]       = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  // Filtruj słówka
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

  // Grupy po 10 i 20
  const groups20 = useMemo(() => {
    const g = []
    for (let i = 0; i < words.length; i += 20)
      g.push({ n: g.length + 1, words: words.slice(i, i + 20) })
    return g
  }, [words])

  const groups10 = useMemo(() => {
    const g = []
    for (let i = 0; i < words.length; i += 10)
      g.push({ n: g.length + 1, words: words.slice(i, i + 10) })
    return g
  }, [words])

  return (
    <div className="admin-panel">
      {/* Toast */}
      {toast && <div className="admin-toast">{toast}</div>}

      {/* Modals */}
      {editWord && (
        <WordModal
          word={editWord === 'new' ? null : editWord}
          onSave={(form) => {
            if (editWord === 'new') {
              onAdd(form)
              showToast('✓ Słówko dodane')
            } else {
              onUpdate(editWord.id, form)
              showToast('✓ Słówko zaktualizowane')
            }
            setEditWord(null)
          }}
          onClose={() => setEditWord(null)}
        />
      )}
      {delWord && (
        <ConfirmModal
          message={`Usunąć słówko "${delWord.en}" (${delWord.pl})?`}
          onConfirm={() => {
            onDelete(delWord.id)
            showToast('✓ Słówko usunięte')
            setDelWord(null)
          }}
          onClose={() => setDelWord(null)}
        />
      )}

      {/* Nagłówek */}
      <div className="admin-header">
        <div>
          <div className="admin-header-title">Panel admina</div>
          <div className="admin-header-sub">{words.length} słówek łącznie</div>
        </div>
        <button className="icon-btn" onClick={onLogout} title="Wyloguj">🚪</button>
      </div>

      {/* Zakładki */}
      <div className="admin-tabs">
        <button className={`admin-tab ${tab === 'words' ? 'active' : ''}`} onClick={() => setTab('words')}>
          📝 Słówka
        </button>
        <button className={`admin-tab ${tab === 'groups' ? 'active' : ''}`} onClick={() => setTab('groups')}>
          📂 Grupy
        </button>
      </div>

      {/* ── ZAKŁADKA SŁÓWKA ─────────────────────────────────────────────── */}
      {tab === 'words' && (
        <div className="admin-content">
          {/* Wyszukiwarka + dodaj */}
          <div className="admin-search-row">
            <div className="admin-search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="input admin-search-input"
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Szukaj po angielsku lub polsku..."
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch('')}>✕</button>
              )}
            </div>
            <button
              className="admin-add-btn"
              onClick={() => setEditWord('new')}
              title="Dodaj słówko"
            >
              ＋
            </button>
          </div>

          {/* Liczba wyników */}
          <div className="admin-results-count">
            {search
              ? `Znaleziono: ${filtered.length} z ${words.length}`
              : `Wszystkie słówka: ${words.length}`}
          </div>

          {/* Lista słówek */}
          <div className="admin-word-list">
            {filtered.length === 0 && (
              <div className="admin-empty">Brak wyników dla „{search}"</div>
            )}
            {filtered.map(w => (
              <div key={w.id} className="admin-word-item">
                <div className="admin-word-main">
                  <span className="admin-word-en">{w.en}</span>
                  <span className="admin-word-arr">→</span>
                  <span className="admin-word-pl">{w.pl}</span>
                </div>
                {w.s1_en && (
                  <div className="admin-word-preview">
                    {w.s1_en.replace(/\*\*(.*?)\*\*/g, '$1').substring(0, 60)}
                    {w.s1_en.length > 60 ? '…' : ''}
                  </div>
                )}
                <div className="admin-word-actions">
                  <button
                    className="admin-action-btn edit"
                    onClick={() => setEditWord(w)}
                  >
                    ✏️ Edytuj
                  </button>
                  <button
                    className="admin-action-btn del"
                    onClick={() => setDelWord(w)}
                  >
                    🗑 Usuń
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Reset do domyślnych */}
          <button
            className="btn-danger"
            style={{ marginTop: 12 }}
            onClick={() => {
              if (window.confirm('Przywrócić domyślną listę 134 słówek? Własne zmiany zostaną utracone.')) {
                onResetWords()
                showToast('✓ Przywrócono domyślne słówka')
              }
            }}
          >
            ↺ Przywróć domyślne słówka
          </button>
        </div>
      )}

      {/* ── ZAKŁADKA GRUPY ──────────────────────────────────────────────── */}
      {tab === 'groups' && (
        <div className="admin-content">
          <div className="admin-groups-info">
            Grupy są generowane automatycznie na podstawie kolejności słówek. Zmień kolejność słówek w zakładce Słówka, aby wpłynąć na skład grup.
          </div>

          <div className="admin-section-label" style={{ marginTop: 12 }}>
            Grupy po 20 słówek ({groups20.length} grup)
          </div>
          {groups20.map(g => (
            <div key={g.n} className="admin-group-card">
              <div className="admin-group-header">
                <span className="admin-group-title">Grupa {g.n}</span>
                <span className="admin-group-count">{g.words.length} słówek</span>
              </div>
              <div className="admin-group-words">
                {g.words.map(w => (
                  <span key={w.id} className="admin-group-word">{w.en}</span>
                ))}
              </div>
            </div>
          ))}

          <div className="admin-section-label" style={{ marginTop: 20 }}>
            Grupy po 10 słówek ({groups10.length} grup)
          </div>
          {groups10.map(g => (
            <div key={g.n} className="admin-group-card">
              <div className="admin-group-header">
                <span className="admin-group-title">Grupa {g.n}</span>
                <span className="admin-group-count">{g.words.length} słówek</span>
              </div>
              <div className="admin-group-words">
                {g.words.map(w => (
                  <span key={w.id} className="admin-group-word">{w.en}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
