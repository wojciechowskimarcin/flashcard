import { useFlashcards }    from './useFlashcards.js'
import { useGroups }        from './useGroups.js'
import HomeView             from './HomeView.jsx'
import StudyView            from './StudyView.jsx'
import StatsView            from './StatsView.jsx'
import GroupsView           from './GroupsView.jsx'
import GroupLearnView       from './GroupLearnView.jsx'
import GroupTestView        from './GroupTestView.jsx'

export default function App() {
  // SM-2 spaced repetition (oryginalny tryb)
  const {
    cards, stats, dueCards,
    session, view, setView,
    startSession, flip, answer, endSession, resetProgress,
  } = useFlashcards()

  // Grupy (nauka + test)
  const {
    groupView, setGroupView,
    groupSession,
    startLearn, startTest,
    groupFlip, groupLearnNext, groupTestAnswer,
    retryTest, exitGroup,
  } = useGroups()

  // Czy jesteśmy w trybie nauki / testu grupy
  const inGroupActivity = view === 'groups' &&
    (groupView === 'learn' || groupView === 'test')

  // Tytuł topbara
  const topTitle = () => {
    if (view === 'home')   return '📚 Fiszki'
    if (view === 'study')  return '🧠 Nauka SR'
    if (view === 'stats')  return '📊 Postęp'
    if (view === 'groups') {
      if (groupView === 'learn') return `📖 ${groupSession?.group?.label}`
      if (groupView === 'test')  return `✏️ Test — ${groupSession?.group?.label}`
      return '📂 Grupy'
    }
  }

  // Przycisk Wróć
  const handleBack = () => {
    if (view === 'study') { endSession(); return }
    if (inGroupActivity)  { exitGroup();  return }
  }

  const showBack = view === 'study' || inGroupActivity

  return (
    <div className="app">
      {/* ── Topbar ── */}
      <div className="topbar">
        {showBack ? (
          <button className="icon-btn" onClick={handleBack} aria-label="Wróć">‹</button>
        ) : (
          <div style={{ width: 36 }} />
        )}
        <span className="topbar-title">{topTitle()}</span>
        <div style={{ width: 36 }} />
      </div>

      {/* ── Widoki ── */}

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

      {view === 'groups' && groupView === 'list' && (
        <GroupsView
          onLearn={startLearn}
          onTest={startTest}
        />
      )}

      {view === 'groups' && groupView === 'learn' && (
        <GroupLearnView
          session={groupSession}
          onFlip={groupFlip}
          onNext={groupLearnNext}
          onExit={exitGroup}
        />
      )}

      {view === 'groups' && groupView === 'test' && (
        <GroupTestView
          session={groupSession}
          onFlip={groupFlip}
          onAnswer={groupTestAnswer}
          onRetry={retryTest}
          onExit={exitGroup}
        />
      )}

      {/* ── Bottom nav (ukryta podczas nauki/testu) ── */}
      {!showBack && (
        <nav className="bottom-nav">
          <button
            className={`nav-tab ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            <span className="nav-icon">🏠</span>
            Dom
          </button>
          <button
            className={`nav-tab ${view === 'groups' ? 'active' : ''}`}
            onClick={() => { setView('groups'); setGroupView('list') }}
          >
            <span className="nav-icon">📂</span>
            Grupy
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
