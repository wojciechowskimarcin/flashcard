import { useState, useCallback, useEffect } from 'react'
import WORDS_DEFAULT from './words.json'

const ADMIN_USER  = 'cytrynek'
const WORDS_KEY   = 'admin_words_v1'
const SETTINGS_KEY = 'admin_settings_v1'
const GROUPS_KEY  = 'admin_groups_v1'
const SESSION_KEY = 'admin_session_v1'

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function loadSettings() {
  try { const r = localStorage.getItem(SETTINGS_KEY); if (r) return JSON.parse(r) } catch {}
  return { groupTabFirst: 'auto' }   // domyślnie: auto pierwsze
}
export function saveSettings(s) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
}

export function loadWords() {
  try { const r = localStorage.getItem(WORDS_KEY); if (r) return JSON.parse(r) } catch {}
  return WORDS_DEFAULT
}
export function saveWords(words) {
  localStorage.setItem(WORDS_KEY, JSON.stringify(words))
}

export function loadCustomGroups() {
  try { const r = localStorage.getItem(GROUPS_KEY); if (r) return JSON.parse(r) } catch {}
  return []
}
export function saveCustomGroups(groups) {
  localStorage.setItem(GROUPS_KEY, JSON.stringify(groups))
}

export function useAdmin() {
  const [isAdmin, setIsAdmin]       = useState(() => !!sessionStorage.getItem(SESSION_KEY))
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoading]  = useState(false)
  const [words, setWordsState]      = useState(loadWords)
  const [customGroups, setCustomGroups] = useState(loadCustomGroups)
  const [settings, setSettingsState]   = useState(loadSettings)

  useEffect(() => { saveWords(words) }, [words])
  useEffect(() => { saveCustomGroups(customGroups) }, [customGroups])
  useEffect(() => { saveSettings(settings) }, [settings])

  // ── Auth ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (user, pass) => {
    setLoading(true); setLoginError('')
    await new Promise(r => setTimeout(r, 300))
    const hash     = await sha256(`${user}:${pass}`)
    const expected = await sha256(`${ADMIN_USER}:@ g@t$!en12`)
    if (user === ADMIN_USER && hash === expected) {
      sessionStorage.setItem(SESSION_KEY, '1'); setIsAdmin(true)
    } else { setLoginError('Nieprawidłowy login lub hasło') }
    setLoading(false)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY); setIsAdmin(false)
  }, [])

  // ── CRUD słówek ───────────────────────────────────────────────────────────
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
    // usuń słówko ze wszystkich grup niestandardowych
    setCustomGroups(prev => prev.map(g => ({ ...g, wordIds: g.wordIds.filter(wid => wid !== id) })))
  }, [])
  const resetWords = useCallback(() => {
    localStorage.removeItem(WORDS_KEY); setWordsState(WORDS_DEFAULT)
  }, [])

  // ── CRUD grup niestandardowych ────────────────────────────────────────────
  const addGroup = useCallback((name, wordIds = []) => {
    setCustomGroups(prev => {
      const maxId = prev.reduce((m, g) => Math.max(m, g.id ?? 0), 0)
      return [...prev, { id: maxId + 1, name, wordIds }]
    })
  }, [])
  const updateGroup = useCallback((id, changes) => {
    setCustomGroups(prev => prev.map(g => g.id === id ? { ...g, ...changes } : g))
  }, [])
  const deleteGroup = useCallback((id) => {
    setCustomGroups(prev => prev.filter(g => g.id !== id))
  }, [])

  const updateSetting = useCallback((key, value) => {
    setSettingsState(prev => ({ ...prev, [key]: value }))
  }, [])

  return {
    isAdmin, login, logout, loginError, loginLoading,
    settings, updateSetting,
    words, addWord, updateWord, deleteWord, resetWords,
    customGroups, addGroup, updateGroup, deleteGroup,
  }
}
