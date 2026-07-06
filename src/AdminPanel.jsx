import { useState, useMemo } from 'react'
import AdminGroups from './AdminGroups.jsx'

const EMPTY = { en:'', pl:'', s1_en:'', s1_pl:'', s2_en:'', s2_pl:'' }

/* ════════════════════════════════════════════════════════════════════════
   Sekcja przypisania do grup wewnątrz WordModal
════════════════════════════════════════════════════════════════════════ */
function GroupAssignment({ wordId, wordIndex, totalWords, customGroups, groupMembership, onToggleGroup }) {
  const [open, setOpen] = useState(false)

  // Oblicz do której grupy auto należy słówko (na podstawie pozycji)
  const autoGroup20 = wordIndex >= 0 ? Math.floor(wordIndex / 20) + 1 : null
  const autoGroup10 = wordIndex >= 0 ? Math.floor(wordIndex / 10) + 1 : null
  const totalG20    = Math.ceil(totalWords / 20)
  const totalG10    = Math.ceil(totalWords / 10)

  const memberCount = groupMembership.size

  return (
    <div className="group-assign-wrap">
      {/* Nagłówek sekcji — klikalny accordion */}
      <button className="group-assign-toggle" onClick={() => setOpen(o => !o)}>
        <span className="admin-section-label" style={{ marginBottom: 0 }}>
          📂 Przypisanie do grup
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {memberCount > 0 && (
            <span className="group-assign-badge">{memberCount} grup</span>
          )}
          <span className="admin-group-chevron">{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {open && (
        <div className="group-assign-body">

          {/* ── Grupy auto — tylko info ────────────────────────── */}
          <div className="group-assign-section-title">Grupy automatyczne (na podstawie pozycji)</div>

          {wordIndex >= 0 ? (
            <div className="auto-group-info-wrap">
              <div className="auto-group-info-row">
                <span className="auto-group-info-label">Grupy po 20:</span>
                <span className="auto-group-info-value">
                  Grupa {autoGroup20} z {totalG20}
                  <span className="auto-group-info-sub">
                    {' '}(pozycja {wordIndex + 1} na liście)
                  </span>
                </span>
              </div>
              <div className="auto-group-info-row">
                <span className="auto-group-info-label">Grupy po 10:</span>
                <span className="auto-group-info-value">
                  Grupa {autoGroup10} z {totalG10}
                </span>
              </div>
              <p className="auto-group-info-hint">
                💡 Aby zmienić przynależność do grup auto, zmień kolejność słówek — słówka są grupowane według pozycji na liście.
              </p>
            </div>
          ) : (
            <p className="auto-group-info-hint">
              ℹ️ Informacja o grupach auto będzie dostępna po zapisaniu słówka.
            </p>
          )}

          {/* ── Grupy niestandardowe — checkboxy ──────────────── */}
          <div className="group-assign-section-title" style={{ marginTop: 10 }}>
            Grupy niestandardowe
          </div>

          {customGroups.length === 0 ? (
            <p className="auto-group-info-hint">
              Brak grup niestandardowych. Utwórz grupę w zakładce 📂 Grupy.
            </p>
          ) : (
            <div className="custom-group-checks">
              {customGroups.map(g => {
                const checked = groupMembership.has(g.id)
                return (
                  <label key={g.id} className={`custom-group-check-row ${checked ? 'checked' : ''}`}>
                    <input
                      type="checkbox"
                      className="word-pick-check"
                      checked={checked}
                      onChange={() => onToggleGroup(g.id)}
                    />
                    <div className="custom-group-check-info">
                      <span className="custom-group-check-name">{g.name}</span>
                      <span className="custom-group-check-count">{g.wordIds.length} słówek</span>
                    </div>
                  </label>
                )
              })}
            </div>
          )}
        </div>
      )}
      {/* ── USTAWIENIA ─────────────────────────────────────────────────── */}
      {tab === 'settings' && (
        <div className="admin-content">
          <div className="admin-section-label">Widok grup</div>

          <div className="settings-option-card">
            <div className="settings-option-info">
              <div className="settings-option-label">Domyślna zakładka grup</div>
              <div className="settings-option-sub">
                Która zakładka wyświetla się jako pierwsza po wejściu w Grupy
              </div>
            </div>
            <div className="settings-toggle-row">
              <button
                className={`settings-tab-btn ${(settings?.groupTabFirst || 'auto') === 'auto' ? 'active' : ''}`}
                onClick={() => onUpdateSetting('groupTabFirst', 'auto')}
              >
                🔄 Automatyczne
              </button>
              <button
                className={`settings-tab-btn ${settings?.groupTabFirst === 'custom' ? 'active' : ''}`}
                onClick={() => onUpdateSetting('groupTabFirst', 'custom')}
              >
                📂 Moje grupy
              </button>
            </div>
            <div className="settings-option-hint">
              Aktualnie pierwsza: <strong style={{ color: 'var(--neon-primary)' }}>
                {settings?.groupTabFirst === 'custom' ? '📂 Moje grupy' : '🔄 Automatyczne'}
              </strong>
            </div>
          </div>

          <div className="admin-groups-info" style={{ marginTop: 8 }}>
            Zmiana widoczna od razu — wróć do zakładki Grupy aby sprawdzić.
          </div>
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   WordModal — formularz + przypisanie do grup
════════════════════════════════════════════════════════════════════════ */
function WordModal({ word, allWords, customGroups, onSave, onClose }) {
  const [form, setForm] = useState(word ? { ...word } : { ...EMPTY })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  // Które grupy niestandardowe zawierają to słówko
  const [groupMembership, setGroupMembership] = useState(() => {
    if (!word) return new Set()
    return new Set(
      customGroups.filter(g => g.wordIds.includes(word.id)).map(g => g.id)
    )
  })

  const toggleGroup = (groupId) => {
    setGroupMembership(prev => {
      const next = new Set(prev)
      next.has(groupId) ? next.delete(groupId) : next.add(groupId)
      return next
    })
  }

  const wordIndex = word ? allWords.findIndex(w => w.id === word.id) : -1
  const isValid   = form.en.trim() && form.pl.trim()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{word ? '✏️ Edytuj słówko' : '➕ Nowe słówko'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Pola słówka */}
          <div className="admin-row2">
            <div className="admin-field">
              <label className="admin-label">🇬🇧 Angielski *</label>
              <input
                className="input" value={form.en}
                onChange={e => set('en', e.target.value)}
                placeholder="np. astonish" autoFocus
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">🇵🇱 Polski *</label>
              <input
                className="input" value={form.pl}
                onChange={e => set('pl', e.target.value)}
                placeholder="np. zadziwić"
              />
            </div>
          </div>

          <div className="admin-section-label">Przykład 1</div>
          <div className="admin-field">
            <label className="admin-label">Zdanie EN (użyj **słowo** do wyróżnienia)</label>
            <input
              className="input" value={form.s1_en}
              onChange={e => set('s1_en', e.target.value)}
              placeholder="The trick **astonished** everyone."
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Tłumaczenie PL</label>
            <input
              className="input" value={form.s1_pl}
              onChange={e => set('s1_pl', e.target.value)}
              placeholder="Sztuczka **zaskoczyła** wszystkich."
            />
          </div>

          <div className="admin-section-label">Przykład 2</div>
          <div className="admin-field">
            <label className="admin-label">Zdanie EN</label>
            <input
              className="input" value={form.s2_en}
              onChange={e => set('s2_en', e.target.value)}
              placeholder="It never fails to **astonish** me."
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Tłumaczenie PL</label>
            <input
              className="input" value={form.s2_pl}
              onChange={e => set('s2_pl', e.target.value)}
              placeholder="Nigdy nie przestaje mnie **zdumiewać**."
            />
          </div>

          {/* Sekcja przypisania do grup */}
          <GroupAssignment
            wordId={word?.id}
            wordIndex={wordIndex}
            totalWords={allWords.length}
            customGroups={customGroups}
            groupMembership={groupMembership}
            onToggleGroup={toggleGroup}
          />
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" style={{ flex:1 }} onClick={onClose}>Anuluj</button>
          <button
            className="start-btn" style={{ flex:2, padding:'13px' }}
            disabled={!isValid}
            onClick={() => isValid && onSave(form, groupMembership)}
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
          <button
            className="btn-danger"
            style={{ flex:1, padding:'13px', borderRadius:'var(--radius-lg)' }}
            onClick={onConfirm}
          >
            Usuń
          </button>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   Główny panel
════════════════════════════════════════════════════════════════════════ */
export default function AdminPanel({
  words, onAdd, onUpdate, onDelete, onResetWords,
  customGroups, onAddGroup, onUpdateGroup, onDeleteGroup,
  settings, onUpdateSetting,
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
      w.s1_en?.toLowerCase().includes(q)
    )
  }, [words, search])

  /* Zapisz słówko + zaktualizuj przynależność do grup niestandardowych */
  const handleSaveWord = (form, groupMembership) => {
    let savedId

    if (editWord === 'new') {
      // Nowe słówko — dodaj i pobierz jego id
      const maxId = words.reduce((m, w) => Math.max(m, w.id ?? 0), 0)
      savedId = maxId + 1
      onAdd(form)
      showToast('✓ Słówko dodane')
    } else {
      savedId = editWord.id
      onUpdate(editWord.id, form)
      showToast('✓ Zaktualizowano')
    }

    // Zaktualizuj grupy niestandardowe — dodaj/usuń to słówko
    customGroups.forEach(g => {
      const shouldBeMember = groupMembership.has(g.id)
      const isMember       = g.wordIds.includes(savedId)

      if (shouldBeMember && !isMember) {
        onUpdateGroup(g.id, { wordIds: [...g.wordIds, savedId] })
      } else if (!shouldBeMember && isMember) {
        onUpdateGroup(g.id, { wordIds: g.wordIds.filter(id => id !== savedId) })
      }
    })

    setEditWord(null)
  }

  /* Ikona grup dla słówka w liście */
  const getGroupIcons = (wordId) => {
    const inGroups = customGroups.filter(g => g.wordIds.includes(wordId))
    if (inGroups.length === 0) return null
    return (
      <span className="word-group-icons" title={inGroups.map(g => g.name).join(', ')}>
        {inGroups.slice(0, 2).map(g => (
          <span key={g.id} className="word-group-tag">{g.name}</span>
        ))}
        {inGroups.length > 2 && <span className="word-group-tag">+{inGroups.length - 2}</span>}
      </span>
    )
  }

  return (
    <div className="admin-panel">
      {toast && <div className="admin-toast">{toast}</div>}

      {editWord && (
        <WordModal
          word={editWord === 'new' ? null : editWord}
          allWords={words}
          customGroups={customGroups}
          onSave={handleSaveWord}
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

      {/* Zakładki */}
      <div className="admin-tabs">
        <button className={`admin-tab ${tab==='words'    ? 'active':''}`} onClick={() => setTab('words')}>📝 Słówka</button>
        <button className={`admin-tab ${tab==='groups'   ? 'active':''}`} onClick={() => setTab('groups')}>📂 Grupy</button>
        <button className={`admin-tab ${tab==='auto'     ? 'active':''}`} onClick={() => setTab('auto')}>🔄 Auto</button>
        <button className={`admin-tab ${tab==='settings' ? 'active':''}`} onClick={() => setTab('settings')}>⚙️</button>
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
                placeholder="Szukaj..."
              />
              {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
            </div>
            <button className="admin-add-btn" onClick={() => setEditWord('new')}>＋</button>
          </div>

          <div className="admin-results-count">
            {search ? `Znaleziono: ${filtered.length} z ${words.length}` : `Słówek: ${words.length}`}
          </div>

          <div className="admin-word-list">
            {filtered.length === 0 && <div className="admin-empty">Brak wyników dla „{search}"</div>}
            {filtered.map((w, idx) => {
              // indeks w pełnej liście (nie filtrowanej) — do obliczenia grup auto
              const realIdx = words.findIndex(x => x.id === w.id)
              const g20 = Math.floor(realIdx / 20) + 1
              const g10 = Math.floor(realIdx / 10) + 1

              return (
                <div key={w.id} className="admin-word-item">
                  <div className="admin-word-main">
                    <span className="admin-word-en">{w.en}</span>
                    <span className="admin-word-arr">→</span>
                    <span className="admin-word-pl">{w.pl}</span>
                  </div>

                  {/* Tagi grup */}
                  <div className="admin-word-groups-row">
                    <span className="word-auto-tag" title="Grupa w podziale po 20">G20·{g20}</span>
                    <span className="word-auto-tag" title="Grupa w podziale po 10">G10·{g10}</span>
                    {getGroupIcons(w.id)}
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
              )
            })}
          </div>

          <button className="btn-danger" style={{ marginTop:12 }}
            onClick={() => {
              if (window.confirm('Przywrócić domyślne 134 słówka?')) {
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
            Grupy auto generowane z kolejności słówek na liście. Pozycja słówka determinuje jego grupę.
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
