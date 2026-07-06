import { useState, useCallback } from 'react'

/* ── Web Speech ──────────────────────────────────────────────────────── */
function useSpeech() {
  const [speaking, setSpeaking] = useState(null)
  const speak = useCallback((text, key) => {
    if (!window.speechSynthesis) return
    const clean = text.replace(/\*\*(.*?)\*\*/g, '$1')
    if (speaking === key) { window.speechSynthesis.cancel(); setSpeaking(null); return }
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(clean)
    utt.lang = 'en-US'; utt.rate = 0.88
    const voices = window.speechSynthesis.getVoices()
    const v = voices.find(v => v.lang.startsWith('en') && (v.localService || v.name.includes('Samantha')))
           || voices.find(v => v.lang.startsWith('en'))
    if (v) utt.voice = v
    utt.onstart = () => setSpeaking(key)
    utt.onend   = () => setSpeaking(null)
    utt.onerror = () => setSpeaking(null)
    window.speechSynthesis.speak(utt)
  }, [speaking])
  const stop = useCallback(() => { window.speechSynthesis?.cancel(); setSpeaking(null) }, [])
  return { speak, stop, speaking, supported: typeof window !== 'undefined' && 'speechSynthesis' in window }
}

function gtUrl(text) {
  return `https://translate.google.pl/saved?sl=en&tl=pl&text=${encodeURIComponent(text.replace(/\*\*(.*?)\*\*/g,'$1'))}&op=translate`
}

function SpeakBtn({ text, speechKey, mode, speaking, onSpeak }) {
  const isPlaying = mode === 'web' && speaking === speechKey
  if (mode === 'gt') return (
    <a href={gtUrl(text)} target="_blank" rel="noopener noreferrer"
       className="speak-btn gt-btn" title="Google Translate" onClick={e => e.stopPropagation()}>🌐</a>
  )
  return (
    <button className={`speak-btn ${isPlaying ? 'playing' : ''}`}
      onClick={e => { e.stopPropagation(); onSpeak(text, speechKey) }}
      title={isPlaying ? 'Zatrzymaj' : 'Odsłuchaj'}>
      {isPlaying ? '⏹' : '🔊'}
    </button>
  )
}

function Highlight({ text }) {
  if (!text) return null
  return text.split(/\*\*(.*?)\*\*/g).map((p, i) => i % 2 === 1 ? <strong key={i}>{p}</strong> : p)
}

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
          <span className="sentence-en clickable-sentence" onClick={handleClick(s1_en,'s1')}><Highlight text={s1_en} /></span>
          {s1_pl && <span className="sentence-pl"><Highlight text={s1_pl} /></span>}
        </div>
      )}
      {s2_en && (
        <div className="card-sentence">
          <div className="sentence-header">
            <span className="sentence-num">Przykład 2</span>
            <SpeakBtn text={s2_en} speechKey="s2" mode={mode} speaking={speaking} onSpeak={onSpeak} />
          </div>
          <span className="sentence-en clickable-sentence" onClick={handleClick(s2_en,'s2')}><Highlight text={s2_en} /></span>
          {s2_pl && <span className="sentence-pl"><Highlight text={s2_pl} /></span>}
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   GŁÓWNY KOMPONENT
   direction: 'en-pl' (default) | 'pl-en'
════════════════════════════════════════════════════════════════════════ */
export default function FlashCard({ word, flipped, onFlip, easeLabel = '', direction = 'en-pl' }) {
  const SIZES = ['0.72rem','0.82rem','0.92rem','1.05rem','1.18rem']
  const [sizeIdx, setSizeIdx] = useState(1)
  const [mode, setMode]       = useState(() => localStorage.getItem('tts_mode') || 'web')
  const { speak, speaking, supported } = useSpeech()

  const toggleMode = (e) => {
    e.stopPropagation()
    const next = mode === 'web' ? 'gt' : 'web'
    setMode(next); localStorage.setItem('tts_mode', next)
    window.speechSynthesis?.cancel()
  }

  // EN→PL: przód=EN, tył=PL+zdania
  // PL→EN: przód=PL, tył=EN+zdania
  const frontText  = direction === 'en-pl' ? word.en : word.pl
  const backMain   = direction === 'en-pl' ? word.pl : word.en
  const backSub    = direction === 'en-pl' ? word.en : word.pl
  const frontLang  = direction === 'en-pl' ? '🇬🇧 angielski' : '🇵🇱 polski'
  const backLang   = direction === 'en-pl' ? '🇵🇱 polskie tłumaczenie' : '🇬🇧 angielski'
  const ttsText    = direction === 'en-pl' ? word.en : word.en // TTS zawsze EN
  const showSentences = direction === 'en-pl' // zdania tylko w trybie EN→PL

  const handleWordClick = (e) => {
    e.stopPropagation()
    if (mode === 'web' && supported) speak(ttsText, 'word')
    else window.open(gtUrl(ttsText), '_blank')
  }

  return (
    <div className="card-container">

      {/* PRZÓD */}
      {!flipped && (
        <div className="card-front" onClick={onFlip}>
          <span className="card-lang">{frontLang}</span>
          <span className="card-word-front">{frontText}</span>
          <span className="card-hint"><span>👆</span> dotknij aby odkryć</span>
          {easeLabel && <span className="card-ease">{easeLabel}</span>}
        </div>
      )}

      {/* TYŁ */}
      {flipped && (
        <div className="card-back">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%' }}>
            <span className="card-lang">{backLang}</span>
            <div style={{ display:'flex', gap:6, alignItems:'center' }}>
              <div className="font-controls" style={{ marginBottom:0 }}>
                <button className="font-btn" onClick={e => { e.stopPropagation(); setSizeIdx(i => Math.max(0,i-1)) }}>A−</button>
                <button className="font-btn" onClick={e => { e.stopPropagation(); setSizeIdx(i => Math.min(SIZES.length-1,i+1)) }}>A+</button>
              </div>
              <button className="mode-toggle" onClick={toggleMode} title={mode==='web'?'Przełącz na Google Translate':'Przełącz na Web Speech'}>
                {mode==='web' ? '🔊' : '🌐'}
              </button>
            </div>
          </div>

          <div className="card-word-row">
            <span className="card-word-back">{backMain}</span>
            {supported && (
              <SpeakBtn text={ttsText} speechKey="word" mode={mode} speaking={speaking} onSpeak={speak} />
            )}
          </div>

          <span className="card-original clickable-sentence" onClick={handleWordClick} title="Kliknij aby odsłuchać">
            {backSub}
          </span>

          {showSentences && (
            <SentenceBlock word={word} fontSize={SIZES[sizeIdx]} mode={mode} speaking={speaking} onSpeak={speak} />
          )}

          <div className="tts-mode-label">
            {mode==='web' ? '🔊 Web Speech (offline)' : '🌐 Google Translate (online)'}
          </div>
        </div>
      )}
    </div>
  )
}
