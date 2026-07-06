import { useFlashcards }  from './useFlashcards.js'
import { useGroups }      from './useGroups.js'
import { useAdmin }       from './useAdmin.js'
import HomeView           from './HomeView.jsx'
import StudyView          from './StudyView.jsx'
import StatsView          from './StatsView.jsx'
import GroupsView         from './GroupsView.jsx'
import GroupLearnView     from './GroupLearnView.jsx'
import GroupTestView      from './GroupTestView.jsx'
import SearchView         from './SearchView.jsx'
import AdminLogin         from './AdminLogin.jsx'
import AdminPanel         from './AdminPanel.jsx'

export default function App() {
  const {
    isAdmin, login, logout, loginError, loginLoading,
    words, addWord, updateWord, deleteWord, resetWords,
  } = useAdmin()

  const {
    cards, stats, dueCards,
    session, view, setView,
    startSession, flip, answer, endSession, resetProgress,
  } = useFlashcards(words)

  const {
    groupView, setGroupView,
    groupSession,
    startLearn, startTest,
    groupFlip, groupLearnNext, groupTestAnswer,
    retryTest, exitGroup,
  } = useGroups()

  const inGroupActivity = view === 'groups' &&
    (groupView === 'learn' || groupView === 'test')
  const showBack = view === 'study' || inGroupActivity

  // Widok admina — osobny od głównej nawigacji
  if (view === 'admin') {
    if (!isAdmin) {
      return (
        <div className="app">
          <div className="topbar">
            <button className="icon-btn" onClick={() => setView('home')}>‹</button>
            <span className="topbar-title">🔐 Logowanie</span>
            <div style={{ width: 36 }} />
          </div>
          <AdminLogin
            onLogin={login}
            error={loginError}
            loading={loginLoading}
          />
        </div>
      )
    }
    return (
      <div className="app app-admin">
        <AdminPanel
          words={words}
          onAdd={addWord}
          onUpdate={updateWord}
          onDelete={deleteWord}
          onResetWords={resetWords}
          onLogout={() => { logout(); setView('home') }}
        />
      </div>
    )
  }

  const topTitle = () => {
    if (view === 'home')   return '📚 Fiszki'
    if (view === 'study')  return '🧠 Nauka SR'
    if (view === 'stats')  return '📊 Postęp'
    if (view === 'search') return '🔍 Szukaj'
    if (view === 'groups') {
      if (groupView === 'learn') return `📖 ${groupSession?.group?.label}`
      if (groupView === 'test')  return `✏️ Test — ${groupSession?.group?.label}`
      return '📂 Grupy'
    }
  }

  const handleBack = () => {
    if (view === 'study') { endSession(); return }
    if (inGroupActivity)  { exitGroup();  return }
  }

  // Przycisk Dalej w nauce/teście grup — pokazywany w topbarze
  const showNext = view === 'groups' && groupView === 'learn' &&
    groupSession && !groupSession.done && groupSession.flipped

  return (
    <div className="app">
      {/* ── Topbar ─────────────────────────────────────────────────────── */}
      <div className="topbar">
        {showBack ? (
          <button className="icon-btn" onClick={handleBack} aria-label="Wróć">‹</button>
        ) : (
          <div style={{ width: 36 }} />
        )}

        <span className="topbar-title">{topTitle()}</span>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {/* Przycisk Dalej w topbarze (nauka grup) */}
          {showNext && (
            <button
              className="topbar-next-btn"
              onClick={groupLearnNext}
            >
              {groupSession.index + 1 < groupSession.queue.length ? 'Dalej →' : 'Zakończ'}
            </button>
          )}

          {/* Ikona admina */}
          {!showBack && !showNext && (
            <button
              className="icon-btn"
              onClick={() => setView('admin')}
              title="Panel administracyjny"
              aria-label="Admin"
            >
              ⚙️
            </button>
          )}
        </div>
      </div>

      {/* ── Widoki ─────────────────────────────────────────────────────── */}
      {view === 'home' && (
        <HomeView stats={stats} dueCards={dueCards} cards={cards} onStart={startSession} />
      )}
      {view === 'study' && (
        <StudyView session={session} onFlip={flip} onAnswer={answer} onEnd={endSession} />
      )}
      {view === 'stats' && (
        <StatsView stats={stats} cards={cards} onReset={resetProgress} />
      )}
      {view === 'search' && (
        <SearchView words={words} />
      )}
      {view === 'groups' && groupView === 'list' && (
        <GroupsView words={words} onLearn={startLearn} onTest={startTest} />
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

      {/* ── Bottom nav ─────────────────────────────────────────────────── */}
      {!showBack && (
        <nav className="bottom-nav">
          <button className={`nav-tab ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')}>
            <span className="nav-icon">🏠</span>Dom
          </button>
          <button className={`nav-tab ${view === 'search' ? 'active' : ''}`} onClick={() => setView('search')}>
            <span className="nav-icon">🔍</span>Szukaj
          </button>
          <button
            className={`nav-tab ${view === 'groups' ? 'active' : ''}`}
            onClick={() => { setView('groups'); setGroupView('list') }}
          >
            <span className="nav-icon">📂</span>Grupy
          </button>
          <button className={`nav-tab ${view === 'stats' ? 'active' : ''}`} onClick={() => setView('stats')}>
            <span className="nav-icon">📊</span>Postęp
          </button>
        </nav>
      )}
    </div>
  )
}
