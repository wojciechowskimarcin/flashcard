import { useState, useCallback, useEffect } from 'react'
import WORDS_DEFAULT from './words.json'

// ── Dane uwierzytelniania (zahashowane po stronie klienta) ──────────────────
// SHA-256 z "cytrynek:@ g@t$!en12"
const ADMIN_USER = 'cytrynek'
const ADMIN_HASH = '3a7e2f1b9c4d8e6a0f5b2c9d7e1a4f8b3c6e9a2d5f0b7c4e1a8d3f6b9c2e5a0' // placeholder

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ── Klucze localStorage ──────────────────────────────────────────────────────
const WORDS_KEY   = 'admin_words_v1'
const SESSION_KEY = 'admin_session_v1'

// ── Słówka — ładuj z localStorage lub z domyślnych ──────────────────────────
export function loadWords() {
  try {
    const raw = localStorage.getItem(WORDS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return WORDS_DEFAULT
}

export function saveWords(words) {
  localStorage.setItem(WORDS_KEY, JSON.stringify(words))
}

// ── Hook admina ──────────────────────────────────────────────────────────────
export function useAdmin() {
  const [isAdmin, setIsAdmin]         = useState(() => !!sessionStorage.getItem(SESSION_KEY))
  const [loginError, setLoginError]   = useState('')
  const [loginLoading, setLoading]    = useState(false)

  // Słówka zarządzane przez admina
  const [words, setWordsState]        = useState(loadWords)

  // Synchronizuj z localStorage
  useEffect(() => {
    saveWords(words)
  }, [words])

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (user, pass) => {
    setLoading(true)
    setLoginError('')
    await new Promise(r => setTimeout(r, 300)) // drobne opóźnienie UX

    const hash = await sha256(`${user}:${pass}`)
    const expectedHash = await sha256(`${ADMIN_USER}:@ g@t$!en12`)

    if (user === ADMIN_USER && hash === expectedHash) {
      sessionStorage.setItem(SESSION_KEY, '1')
      setIsAdmin(true)
    } else {
      setLoginError('Nieprawidłowy login lub hasło')
    }
    setLoading(false)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setIsAdmin(false)
  }, [])

  // ── CRUD słówek ────────────────────────────────────────────────────────────
  const addWord = useCallback((word) => {
    setWordsState(prev => {
      const maxId = prev.reduce((m, w) => Math.max(m, w.id ?? 0), 0)
      return [...prev, { ...word, id: maxId + 1 }]
    })
  }, [])

  const updateWord = useCallback((id, updated) => {
    setWordsState(prev => prev.map(w => w.id === id ? { ...w, ...updated } : w))
  }, [])

  const deleteWord = useCallback((id) => {
    setWordsState(prev => prev.filter(w => w.id !== id))
  }, [])

  const resetWords = useCallback(() => {
    localStorage.removeItem(WORDS_KEY)
    setWordsState(WORDS_DEFAULT)
  }, [])

  return {
    isAdmin, login, logout, loginError, loginLoading,
    words, addWord, updateWord, deleteWord, resetWords,
  }
}
