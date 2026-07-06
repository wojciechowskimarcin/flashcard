import { useState }         from 'react'
import { useFlashcards }    from './useFlashcards.js'
import { useGroups }        from './useGroups.js'
import { useAdmin }         from './useAdmin.js'
import HomeView             from './HomeView.jsx'
import StudyView            from './StudyView.jsx'
import StatsView            from './StatsView.jsx'
import GroupsView           from './GroupsView.jsx'
import GroupLearnView       from './GroupLearnView.jsx'
import GroupTestView        from './GroupTestView.jsx'
import GroupFillView        from './GroupFillView.jsx'
import SearchView           from './SearchView.jsx'
import AdminLogin           from './AdminLogin.jsx'
import AdminPanel           from './AdminPanel.jsx'
import OfflineBanner        from './OfflineBanner.jsx'

export default function App() {
  const {
    isAdmin, login, logout, loginError, loginLoading,
    words, addWord, updateWord, deleteWord, resetWords,
    customGroups, addGroup, updateGroup, deleteGroup,
    settings, updateSetting,
  } = useAdmin()

  const {
    cards, stats, dueCards,
    session, view, setView,
    startSession, flip, answer, endSession, resetProgress,
  } = useFlashcards(words)

  const {
    groupView, setGroupView, groupSession,
    startLearn, startTest, startFill,
    groupFlip, groupLearnNext,
    groupTestAnswer,
    groupFillAnswer, groupFillNext,
    retryTest, exitGroup,
  } = useGroups()

  // Kierunek nauki — przełącznik dla Ucz się i Testu
  // Domyślnie EN→PL, przechowywany w localStorage
  const [direction, setDirection] = useState(
    () => localStorage.getItem('group_direction') || 'en-pl'
  )

  const toggleDirection = () => {
    const next = direction === 'en-pl' ? 'pl-en' : 'en-pl'
    setDirection(next)
    localStorage.setItem('group_direction', next)
  }

  const handleLearnClick = (group) => startLearn(group, direction)
  const handleTestClick  = (group) => startTest(group, direction)
  const handleFillClick  = (group) => startFill(group, words)

  const inGroupActivity = view === 'groups' &&
    (groupView === 'learn' || groupView === 'test' || groupView === 'fill')
  const showBack = view === 'study' || inGroupActivity

  // ── Admin widok ──────────────────────────────────────────────────────────
  if (view === 'admin') {
    if (!isAdmin) return (
      <div className="app">
        <div className="topbar">
          <button className="icon-btn" onClick={() => setView('home')}>‹</button>
          <span className="topbar-title">🔐 Logowanie</span>
          <div style={{ width:36 }} />
        </div>
        <AdminLogin onLogin={login} error={loginError} loading={loginLoading} />
      </div>
    )
    return (
      <div className="app app-admin">
        <AdminPanel
          words={words}
          onAdd={addWord} onUpdate={updateWord} onDelete={deleteWord} onResetWords={resetWords}
          customGroups={customGroups}
          onAddGroup={addGroup} onUpdateGroup={updateGroup} onDeleteGroup={deleteGroup}
          settings={settings} onUpdateSetting={updateSetting}
          onLogout={() => { logout(); setView('home') }}
        />
      </div>
    )
  }

  // ── Tytuł topbara ────────────────────────────────────────────────────────
  const topTitle = () => {
    if (view === 'home')   return '📚 Fiszki'
    if (view === 'study')  return '🧠 Nauka SR'
    if (view === 'stats')  return '📊 Postęp'
    if (view === 'search') return '🔍 Szukaj'
    if (view === 'groups') {
      if (groupView === 'learn') return `📖 ${groupSession?.group?.label}`
      if (groupView === 'test')  return `✏️ ${groupSession?.group?.label}`
      if (groupView === 'fill')  return `🧩 ${groupSession?.group?.label}`
      return '📂 Grupy'
    }
  }

  const handleBack = () => {
    if (view === 'study') { endSession(); return }
    if (inGroupActivity)  { exitGroup();  return }
  }

  // Przycisk Dalej (nauka grupy po odwróceniu)
  const showNextLearn = view === 'groups' && groupView === 'learn' &&
    groupSession && !groupSession.done && groupSession.flipped

  // Przełącznik kierunku — widoczny tylko na liście grup (nie podczas sesji)
  const showDirToggle = view === 'groups' && groupView === 'list'

  const handleFillRetry = () => {
    if (!groupSession) return
    startFill(groupSession.group, words)
  }

  return (
    <div className="app">
      {/* ── Topbar ─────────────────────────────────────────────────────── */}
      <div className="topbar">
        {showBack
          ? <button className="icon-btn" onClick={handleBack}>‹</button>
          : <div style={{ width:36 }} />
        }
        <span className="topbar-title">{topTitle()}</span>

        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          {/* Przycisk Dalej (nauka grupy) */}
          {showNextLearn && (
            <button className="topbar-next-btn" onClick={groupLearnNext}>
              {groupSession.index + 1 < groupSession.queue.length ? 'Dalej →' : 'Zakończ'}
            </button>
          )}

          {/* Przełącznik kierunku na liście grup */}
          {showDirToggle && (
            <button
              className={`dir-toggle-btn ${direction === 'pl-en' ? 'active' : ''}`}
              onClick={toggleDirection}
              title={direction === 'en-pl' ? 'Kliknij aby zmienić na PL→EN' : 'Kliknij aby zmienić na EN→PL'}
            >
              {direction === 'en-pl' ? '🇬🇧→🇵🇱' : '🇵🇱→🇬🇧'}
            </button>
          )}

          {/* Ikona admina */}
          {!showBack && !showNextLearn && !showDirToggle && (
            <button className="icon-btn" onClick={() => setView('admin')} title="Admin">⚙️</button>
          )}
          {/* Admin ikona obok przełącznika kierunku */}
          {showDirToggle && (
            <button className="icon-btn" onClick={() => setView('admin')} title="Admin">⚙️</button>
          )}
        </div>
      </div>

      {/* Baner offline */}
      <OfflineBanner />

      {/* ── Widoki ─────────────────────────────────────────────────────── */}
      {view === 'home'   && <HomeView stats={stats} dueCards={dueCards} cards={cards} onStart={startSession} />}
      {view === 'study'  && <StudyView session={session} onFlip={flip} onAnswer={answer} onEnd={endSession} />}
      {view === 'stats'  && <StatsView stats={stats} cards={cards} onReset={resetProgress} />}
      {view === 'search' && <SearchView words={words} />}

      {view === 'groups' && groupView === 'list' && (
        <GroupsView
          words={words}
          customGroups={customGroups}
          direction={direction}
          groupTabFirst={settings?.groupTabFirst || 'auto'}
          onLearn={handleLearnClick}
          onTest={handleTestClick}
          onFill={handleFillClick}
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
          onRetry={() => { retryTest('test'); setGroupView('test') }}
          onRetryFill={groupSession?.group?.words?.some(w=>w.s1_en||w.s2_en) ? handleFillRetry : null}
          onExit={exitGroup}
        />
      )}
      {view === 'groups' && groupView === 'fill' && (
        <GroupFillView
          session={groupSession}
          onAnswer={groupFillAnswer}
          onNext={groupSession?.done ? handleFillRetry : groupFillNext}
          onExit={exitGroup}
        />
      )}

      {/* ── Bottom nav ─────────────────────────────────────────────────── */}
      {!showBack && (
        <nav className="bottom-nav">
          <button className={`nav-tab ${view==='home'   ? 'active':''}`} onClick={() => setView('home')}>
            <span className="nav-icon">🏠</span>Dom
          </button>
          <button className={`nav-tab ${view==='search' ? 'active':''}`} onClick={() => setView('search')}>
            <span className="nav-icon">🔍</span>Szukaj
          </button>
          <button
            className={`nav-tab ${view==='groups' ? 'active':''}`}
            onClick={() => { setView('groups'); setGroupView('list') }}
          >
            <span className="nav-icon">📂</span>Grupy
          </button>
          <button className={`nav-tab ${view==='stats'  ? 'active':''}`} onClick={() => setView('stats')}>
            <span className="nav-icon">📊</span>Postęp
          </button>
        </nav>
      )}
    </div>
  )
}
