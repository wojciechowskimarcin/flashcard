import { useState, useCallback, useRef } from 'react'

/* ════════════════════════════════════════════════════════════════════════
   useSpeech — Web Speech API
════════════════════════════════════════════════════════════════════════ */
function useSpeech() {
  const [speaking, setSpeaking] = useState(null)

  const speak = useCallback((text, key) => {
    if (!window.speechSynthesis) return
    const clean = text.replace(/\*\*(.*?)\*\*/g, '$1')

    if (speaking === key) {
      window.speechSynthesis.cancel()
      setSpeaking(null)
      return
    }

    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(clean)
    utt.lang  = 'en-US'
    utt.rate  = 0.88

    const voices = window.speechSynthesis.getVoices()
    const enVoice = voices.find(v =>
      v.lang.startsWith('en') &&
      (v.localService || v.name.includes('Samantha') || v.name.includes('Daniel'))
    ) || voices.find(v => v.lang.startsWith('en'))
    if (enVoice) utt.voice = enVoice

    utt.onstart = () => setSpeaking(key)
    utt.onend   = () => setSpeaking(null)
    utt.onerror = () => setSpeaking(null)
    window.speechSynthesis.speak(utt)
  }, [speaking])

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel()
    setSpeaking(null)
  }, [])

  return {
    speak, stop, speaking,
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window
  }
}

/* ── Google Translate URL ─────────────────────────────────────────────── */
function gtUrl(text) {
  const clean = text.replace(/\*\*(.*?)\*\*/g, '$1')
  return `https://translate.google.pl/saved?sl=en&tl=pl&text=${encodeURIComponent(clean)}&op=translate`
}

/* ════════════════════════════════════════════════════════════════════════
   SpeakBtn — jeden przycisk, dwa tryby
   mode: 'web' | 'gt'
════════════════════════════════════════════════════════════════════════ */
function SpeakBtn({ text, speechKey, mode, speaking, onSpeak }) {
  const isPlaying = mode === 'web' && speaking === speechKey

  if (mode === 'gt') {
    return (
      <a
        href={gtUrl(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="speak-btn gt-btn"
        title="Odsłuchaj przez Google Translate"
        onClick={e => e.stopPropagation()}
      >
        🌐
      </a>
    )
  }

  // mode === 'web'
  return (
    <button
      className={`speak-btn ${isPlaying ? 'playing' : ''}`}
      onClick={e => { e.stopPropagation(); onSpeak(text, speechKey) }}
      title={isPlaying ? 'Zatrzymaj' : 'Odsłuchaj (Web Speech)'}
    >
      {isPlaying ? '⏹' : '🔊'}
    </button>
  )
}

/* ── Wyróżnienie **bold** ─────────────────────────────────────────────── */
function Highlight({ text }) {
  if (!text) return null
  return text.split(/\*\*(.*?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  )
}

/* ── Blok zdań ───────────────────────────────────────────────────────── */
function SentenceBlock({ word, fontSize, mode, speaking, onSpeak }) {
  const { s1_en, s1_pl, s2_en, s2_pl } = word
  if (!s1_en && !s2_en) return null

  const handleClick = (text, key) => e => {
    e.stopPropagation()
    if (mode === 'web') onSpeak(text, key)
    else window.open(gtUrl(text), '_blank')
  }

  return (
    <div className="card-sentences" style={{ '--sentence-size': fontSize }}>
      {s1_en && (
        <div className="card-sentence">
          <div className="sentence-header">
            <span className="sentence-num">Przykład 1</span>
            <SpeakBtn text={s1_en} speechKey="s1" mode={mode} speaking={speaking} onSpeak={onSpeak} />
          </div>
          <span className="sentence-en clickable-sentence" onClick={handleClick(s1_en, 's1')} title="Kliknij aby odsłuchać">
            <Highlight text={s1_en} />
          </span>
          {s1_pl && <span className="sentence-pl"><Highlight text={s1_pl} /></span>}
        </div>
      )}
      {s2_en && (
        <div className="card-sentence">
          <div className="sentence-header">
            <span className="sentence-num">Przykład 2</span>
            <SpeakBtn text={s2_en} speechKey="s2" mode={mode} speaking={speaking} onSpeak={onSpeak} />
          </div>
          <span className="sentence-en clickable-sentence" onClick={handleClick(s2_en, 's2')} title="Kliknij aby odsłuchać">
            <Highlight text={s2_en} />
          </span>
          {s2_pl && <span className="sentence-pl"><Highlight text={s2_pl} /></span>}
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   GŁÓWNY KOMPONENT
════════════════════════════════════════════════════════════════════════ */
export default function FlashCard({ word, flipped, onFlip, easeLabel = '' }) {
  const SIZES = ['0.72rem', '0.82rem', '0.92rem', '1.05rem', '1.18rem']
  const [sizeIdx, setSizeIdx] = useState(1)
  // Zapamiętaj tryb w localStorage żeby nie resetował się między fiszkami
  const [mode, setMode] = useState(() =>
    localStorage.getItem('tts_mode') || 'web'
  )
  const { speak, speaking, supported } = useSpeech()

  const toggleMode = (e) => {
    e.stopPropagation()
    const next = mode === 'web' ? 'gt' : 'web'
    setMode(next)
    localStorage.setItem('tts_mode', next)
    window.speechSynthesis?.cancel()
  }

  const handleWordClick = (e) => {
    e.stopPropagation()
    if (mode === 'web' && supported) speak(word.en, 'word')
    else window.open(gtUrl(word.en), '_blank')
  }

  return (
    <div className="card-container">

      {/* ══ PRZÓD ════════════════════════════════════════════════════════ */}
      {!flipped && (
        <div className="card-front" onClick={onFlip}>
          <span className="card-lang">🇬🇧 angielski</span>
          <span className="card-word-front">{word.en}</span>
          <span className="card-hint"><span>👆</span> dotknij aby odkryć</span>
          {easeLabel && <span className="card-ease">{easeLabel}</span>}
        </div>
      )}

      {/* ══ TYŁ ══════════════════════════════════════════════════════════ */}
      {flipped && (
        <div className="card-back">

          {/* Pasek: język + A-/A+ + przełącznik trybu */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%' }}>
            <span className="card-lang">🇵🇱 polskie tłumaczenie</span>
            <div style={{ display:'flex', gap:6, alignItems:'center' }}>
              <div className="font-controls" style={{ marginBottom:0 }}>
                <button className="font-btn" onClick={e => { e.stopPropagation(); setSizeIdx(i => Math.max(0, i-1)) }} title="Zmniejsz">A−</button>
                <button className="font-btn" onClick={e => { e.stopPropagation(); setSizeIdx(i => Math.min(SIZES.length-1, i+1)) }} title="Zwiększ">A+</button>
              </div>
              {/* Przełącznik Web Speech ↔ Google Translate */}
              <button
                className="mode-toggle"
                onClick={toggleMode}
                title={mode === 'web' ? 'Przełącz na Google Translate' : 'Przełącz na Web Speech'}
              >
                {mode === 'web' ? '🔊' : '🌐'}
              </button>
            </div>
          </div>

          {/* Słowo + przycisk odsłuchu */}
          <div className="card-word-row">
            <span className="card-word-back">{word.pl}</span>
            <SpeakBtn text={word.en} speechKey="word" mode={mode} speaking={speaking} onSpeak={speak} />
          </div>

          {/* Oryginał klikalny */}
          <span
            className="card-original clickable-sentence"
            onClick={handleWordClick}
            title="Kliknij aby odsłuchać"
          >
            {word.en}
          </span>

          {/* Zdania */}
          <SentenceBlock
            word={word}
            fontSize={SIZES[sizeIdx]}
            mode={mode}
            speaking={speaking}
            onSpeak={speak}
          />

          {/* Etykieta aktywnego trybu */}
          <div className="tts-mode-label">
            {mode === 'web'
              ? '🔊 Web Speech (offline)'
              : '🌐 Google Translate (online, nowa karta)'}
          </div>
        </div>
      )}
    </div>
  )
}
