export function makeGroups(words, size) {
  return Array.from({ length: Math.ceil(words.length / size) }, (_, i) => {
    const slice = words.slice(i * size, i * size + size)
    return {
      id:    `auto_${size}_${i + 1}`,
      size:  slice.length,
      label: `Grupa ${i + 1}`,
      range: `${i * size + 1}–${i * size + slice.length}`,
      words: slice,
    }
  })
}
