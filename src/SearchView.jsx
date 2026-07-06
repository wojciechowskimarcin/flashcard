import { useState, useMemo } from 'react'

export default function SearchView({ words }) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return []
    return words.filter(w =>
      w.en?.toLowerCase().includes(q) ||
      w.pl?.toLowerCase().includes(q)
    )
  }, [query, words])

  return (
    <div className="search-view">
      {/* Pole wyszukiwania */}
      <div className="search-bar-wrap">
        <span className="search-icon">🔍</span>
        <input
          className="input search-main-input"
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Szukaj po angielsku lub polsku..."
          autoFocus
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')}>✕</button>
        )}
      </div>

      {/* Wyniki */}
      {!query && (
        <div className="search-hint">
          <span style={{ fontSize: '2rem' }}>🔍</span>
          <p>Wpisz słówko lub frazę aby wyszukać</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Wyszukuje zarówno po angielsku jak i po polsku
          </p>
        </div>
      )}

      {query && results.length === 0 && (
        <div className="search-hint">
          <span style={{ fontSize: '2rem' }}>🤷</span>
          <p>Brak wyników dla „{query}"</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div className="search-count">
            {results.length} {results.length === 1 ? 'wynik' : results.length < 5 ? 'wyniki' : 'wyników'}
          </div>
          <div className="search-results">
            {results.map(w => (
              <div key={w.id} className="search-result-item">
                <div className="search-result-main">
                  <span className="search-result-en">{highlightMatch(w.en, query)}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>→</span>
                  <span className="search-result-pl">{highlightMatch(w.pl, query)}</span>
                </div>
                {w.s1_en && (
                  <div className="search-result-example">
                    {w.s1_en.replace(/\*\*(.*?)\*\*/g, '$1')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// Wyróżnia pasującą frazę w tekście
function highlightMatch(text, query) {
  if (!text || !query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: 'rgba(167,139,250,0.3)', color: 'var(--neon-primary)', borderRadius: 3, padding: '0 2px' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}
