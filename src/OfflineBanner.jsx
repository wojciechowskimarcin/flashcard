import { useState, useEffect } from 'react'

export default function OfflineBanner() {
  const [offline,     setOffline]     = useState(!navigator.onLine)
  const [justOnline,  setJustOnline]  = useState(false)
  const [swReady,     setSwReady]     = useState(false)
  const [swUpdated,   setSwUpdated]   = useState(false)

  useEffect(() => {
    // Nasłuch na zmianę połączenia
    const goOffline = () => {
      setOffline(true)
      setJustOnline(false)
    }

    const goOnline = () => {
      setOffline(false)
      setJustOnline(true)
      // Schowaj komunikat "jesteś online" po 3 sekundach
      setTimeout(() => setJustOnline(false), 3000)
    }

    window.addEventListener('offline', goOffline)
    window.addEventListener('online',  goOnline)

    // Sprawdź czy service worker jest aktywny
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        setSwReady(true)
      })
    }

    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online',  goOnline)
    }
  }, [])

  if (offline) {
    return (
      <div className="offline-banner offline">
        <span className="offline-icon">📵</span>
        <span className="offline-text">Tryb offline — aplikacja działa normalnie</span>
      </div>
    )
  }

  if (justOnline) {
    return (
      <div className="offline-banner online">
        <span className="offline-icon">✅</span>
        <span className="offline-text">Połączono z siecią</span>
      </div>
    )
  }

  return null
}
