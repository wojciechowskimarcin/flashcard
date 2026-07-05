/**
 * Wyświetla zdania przykładowe na odwróconej fiszce.
 * Wyróżnia słówko w zdaniu (oznaczone **bold**) na kolor bursztynowy.
 */
function highlight(text) {
  if (!text) return null
  // Zamień **wyraz** na <strong>wyraz</strong>
  const parts = text.split(/\*\*(.*?)\*\*/g)
  return parts.map((part, i) =>
    i % 2 === 1
      ? <strong key={i}>{part}</strong>
      : part
  )
}

export default function SentenceBlock({ word }) {
  const { s1_en, s1_pl, s2_en, s2_pl } = word
  if (!s1_en && !s2_en) return null

  return (
    <div className="card-sentences">
      {s1_en && (
        <div className="card-sentence">
          <span className="sentence-num">Przykład 1</span>
          <span className="sentence-en">{highlight(s1_en)}</span>
          {s1_pl && <span className="sentence-pl">{highlight(s1_pl)}</span>}
        </div>
      )}
      {s2_en && (
        <div className="card-sentence">
          <span className="sentence-num">Przykład 2</span>
          <span className="sentence-en">{highlight(s2_en)}</span>
          {s2_pl && <span className="sentence-pl">{highlight(s2_pl)}</span>}
        </div>
      )}
    </div>
  )
}
