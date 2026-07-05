import { useFlashcards } from './useFlashcards.js'
import HomeView  from './HomeView.jsx'
import StudyView from './StudyView.jsx'
import StatsView from './StatsView.jsx'

export default function App() {
  const {
    cards, stats, dueCards,
    session, view, setView,
    startSession, flip, answer, endSession, resetProgress,
  } = useFlashcards()

  const isStudying = view === 'study'

  return (
    <div className="app">
      {/* Topbar */}
      <div className="topbar">
        {isStudying ? (
          <button className="icon-btn" onClick={endSession} aria-label="Wróć">
            ‹
          </button>
        ) : (
          <div style={{ width: 36 }} />
        )}

        <span className="topbar-title">
          {view === 'home'  && '📚 Fiszki'}
          {view === 'study' && '🧠 Nauka'}
          {view === 'stats' && '📊 Postęp'}
        </span>

        <div style={{ width: 36 }} />
      </div>

      {/* Widok */}
      {view === 'home' && (
        <HomeView
          stats={stats}
          dueCards={dueCards}
          cards={cards}
          onStart={startSession}
        />
      )}

      {view === 'study' && (
        <StudyView
          session={session}
          onFlip={flip}
          onAnswer={answer}
          onEnd={endSession}
        />
      )}

      {view === 'stats' && (
        <StatsView
          stats={stats}
          cards={cards}
          onReset={resetProgress}
        />
      )}

      {/* Bottom nav (ukryta podczas nauki) */}
      {!isStudying && (
        <nav className="bottom-nav">
          <button
            className={`nav-tab ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            <span className="nav-icon">🏠</span>
            Dom
          </button>
          <button
            className={`nav-tab ${view === 'stats' ? 'active' : ''}`}
            onClick={() => setView('stats')}
          >
            <span className="nav-icon">📊</span>
            Postęp
          </button>
        </nav>
      )}
    </div>
  )
}
