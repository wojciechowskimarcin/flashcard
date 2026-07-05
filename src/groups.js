import WORDS from './words.json'

/**
 * Generuje grupy słówek.
 * @param {number} size - rozmiar grupy (10 lub 20)
 * @returns {Array} - tablica grup { id, size, label, words }
 */
export function makeGroups(size) {
  const groups = []
  for (let i = 0; i < WORDS.length; i += size) {
    const slice = WORDS.slice(i, i + size)
    const num   = Math.floor(i / size) + 1
    groups.push({
      id:    `g${size}_${num}`,
      size:  slice.length,
      label: `Grupa ${num}`,
      range: `${i + 1}–${i + slice.length}`,
      words: slice,
    })
  }
  return groups
}

export const GROUPS_20 = makeGroups(20)
export const GROUPS_10 = makeGroups(10)
