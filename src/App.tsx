import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Layers,
  LogOut,
  Moon,
  Settings,
  StickyNote,
  Sun,
  User,
} from 'lucide-react';
import {
  CURRICULUM_MODULES,
  FINAL_EXAM_QUESTIONS,
  FLASHCARDS_DATA,
  INITIAL_EVENTS,
  INITIAL_MEMOS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_USERS,
  QUIZ_BANKS,
} from './course-data.js';
import { apiRequest, type BootstrapData, type ExamAttempt } from './api';
import type { AppUser, CalendarEvent, QuizAttempt, StudyMemo } from './course-data';
import { LogicGateLogo } from './components/LogicGateGraphics';
import { SidebarItem } from './components/SidebarItem';
import { LandingPage } from './views/LandingPage';
import {
  AssessmentsHubView,
  ExamRunnerView,
  FlashcardStudyView,
  QuizRunnerView,
} from './views/AssessmentPracticeViews';
import { LessonPlayerView, ModulesListView, StudentDashboardView } from './views/CourseViews';
import { AnswerReviewView, ResultsView } from './views/ResultsViews';
import {
  FloatingMemoWidget,
  ManageStudentsView,
  ScheduleCalendarView,
  SettingsView,
  TeacherDashboardView,
} from './views/TeacherViews';

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Theme & Layout State
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [databaseError, setDatabaseError] = useState('');

  // Auth & database-backed state
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(null);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'activate' | null
  const [signupRoleHint, setSignupRoleHint] = useState('student'); // 'student' | 'teacher'
  const [infoModal, setInfoModal] = useState(null); // 'about' | 'outline' | null

  // Navigation State
  // Views: 'dashboard' | 'modules' | 'lesson' | 'assessments' | 'quiz' | 'exam' | 'results' | 'review' | 'schedule' | 'students' | 'settings'
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState(1);
  const [selectedFlashcardId, setSelectedFlashcardId] = useState(1);
  const [selectedFlashcardTopic, setSelectedFlashcardTopic] = useState('Gate Basics');
  const [flashcardProgressByUser, setFlashcardProgressByUser] = useState({});
  const [starredFlashcardIds, setStarredFlashcardIds] = useState([]);
  const [courseModules, setCourseModules] = useState(CURRICULUM_MODULES);
  const [courseFlashcards, setCourseFlashcards] = useState(FLASHCARDS_DATA);
  const [quizBanks, setQuizBanks] = useState(QUIZ_BANKS);
  const [finalExamQuestions, setFinalExamQuestions] = useState(FINAL_EXAM_QUESTIONS);

  // Assessments & Progress State
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(INITIAL_QUIZ_ATTEMPTS.map((attempt, index) => ({
    ...attempt,
    id: index + 101,
  })));
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([]);
  const [inProgressExam, setInProgressExam] = useState(null); // { answers: {}, timeLeft: 4500 }
  const [lastResult, setLastResult] = useState(null); // { type: 'quiz'|'exam', attempt, questions }

  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);

  // Global Floating Memo State
  const [memoOpen, setMemoOpen] = useState(false);
  const [memos, setMemos] = useState<StudyMemo[]>(INITIAL_MEMOS.map((memo, index) => ({
    ...memo,
    id: index + 1,
    updatedAt: 'Today',
  })));

  const applyBootstrap = (data) => {
    setUsers(data.users);
    setCurrentUser(data.user);
    setCourseModules(data.modules);
    setCourseFlashcards(data.flashcards);
    setQuizBanks(data.quizBanks);
    setFinalExamQuestions(data.finalExamQuestions);
    setQuizAttempts(data.quizAttempts);
    setExamAttempts(data.examAttempts);
    setEvents(data.events);
    setMemos(data.memos);
    setInProgressExam(data.inProgressExam);
    setFlashcardProgressByUser((previous) => ({
      ...previous,
      [data.user.id]: data.knownFlashcardIds,
    }));
    setStarredFlashcardIds(data.starredFlashcardIds);
    setDarkMode(data.settings.darkMode);
    setSidebarCollapsed(data.settings.sidebarCollapsed);
  };

  const loadBootstrap = async () => {
    const data = await apiRequest<BootstrapData>('/bootstrap');
    applyBootstrap(data);
    setDatabaseError('');
    return data;
  };

  useEffect(() => {
    let active = true;
    apiRequest<BootstrapData>('/bootstrap')
      .then((data) => {
        if (active) applyBootstrap(data);
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setDatabaseError(error.message || 'Could not load data from MariaDB.');
        }
      })
      .finally(() => {
        if (active) setApiReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateFlashcardProgress = async (topic, knownIds) => {
    if (!currentUser) {
      setDatabaseError('A signed-in user is required to update flashcard progress.');
      return false;
    }
    try {
      await apiRequest('/flashcard-progress', {
        method: 'PUT',
        body: { topic, knownIds },
      });
      const topicCardIds = new Set(
        courseFlashcards.filter((card) => card.topic === topic).map((card) => card.id),
      );
      setFlashcardProgressByUser((previous) => {
        const accountProgress = new Set(previous[currentUser.id] || []);
        topicCardIds.forEach((id) => accountProgress.delete(id));
        knownIds.forEach((id) => accountProgress.add(id));
        return { ...previous, [currentUser.id]: [...accountProgress] };
      });
      setDatabaseError('');
      return true;
    } catch (error) {
      setDatabaseError(error.message);
      return false;
    }
  };

  const updateFlashcardStar = async (flashcardId, isStarred) => {
    try {
      await apiRequest('/flashcard-stars', {
        method: 'PUT',
        body: { flashcardId, isStarred },
      });
      setStarredFlashcardIds((previous) => (
        isStarred
          ? previous.includes(flashcardId) ? previous : [...previous, flashcardId]
          : previous.filter((id) => id !== flashcardId)
      ));
      setDatabaseError('');
      return true;
    } catch (error) {
      setDatabaseError(error.message);
      return false;
    }
  };

  // Apply dark mode class wrapper
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Derived student eligibility & stats
  const studentQuizAttempts = useMemo(
    () => (currentUser ? quizAttempts.filter((a) => a.userId === currentUser.id) : []),
    [quizAttempts, currentUser]
  );

  const completedModulesCount = useMemo(() => {
    const distinct = new Set(studentQuizAttempts.map((a) => a.moduleId));
    return distinct.size;
  }, [studentQuizAttempts]);

  const studentExamAttempts = useMemo(
    () => (currentUser ? examAttempts.filter((a) => a.userId === currentUser.id) : []),
    [examAttempts, currentUser]
  );

  const examEligibility = useMemo(() => {
    if (!currentUser) return { unlocked: false, reason: 'Not logged in' };
    if (currentUser.role === 'teacher') return { unlocked: true, reason: 'Teacher Preview Mode' };
    if (completedModulesCount < 3) {
      return {
        unlocked: false,
        reason: `Complete all 3 topic quizzes first (${completedModulesCount}/3 done)`,
      };
    }
    const userRecord = users.find((u) => u.id === currentUser.id) || currentUser;
    const attemptsUsed = studentExamAttempts.length;
    const allowedAttempts = 1 + (userRecord.retakeGrants || 0);
    if (attemptsUsed >= allowedAttempts) {
      return {
        unlocked: false,
        reason: 'Attempt limit reached (1/1 used). Ask your teacher to grant a retake.',
      };
    }
    return { unlocked: true, reason: 'Unlocked & Ready' };
  }, [currentUser, completedModulesCount, studentExamAttempts, users]);

  // Handlers
  const handleLogin = async (userIdOrName, password) => {
    try {
      await apiRequest('/auth/login', {
        method: 'POST',
        body: { identifier: userIdOrName, password },
      });
      await loadBootstrap();
      setAuthModal(null);
      setActiveView('dashboard');
      return { ok: true };
    } catch (error) {
      setDatabaseError(error.message);
      return { ok: false, error: error.message };
    }
  };

  const handleActivate = async (studentId, fullName, email, newPassword) => {
    try {
      await apiRequest('/auth/activate', {
        method: 'POST',
        body: { userId: studentId, fullName, email, password: newPassword },
      });
      await loadBootstrap();
      setAuthModal(null);
      setActiveView('dashboard');
      return { ok: true };
    } catch (error) {
      setDatabaseError(error.message);
      return { ok: false, error: error.message };
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
      setCurrentUser(null);
      setActiveView('dashboard');
      setMemoOpen(false);
      setDatabaseError('');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const handleStartQuiz = (modId) => {
    setSelectedModuleId(modId);
    setActiveView('quiz');
  };

  const handleSubmitQuiz = async (modId, answersMap, timeUsedSeconds) => {
    try {
      const attempt = await apiRequest<QuizAttempt>('/quiz-attempts', {
        method: 'POST',
        body: { moduleId: modId, answers: answersMap, timeUsedSeconds },
      });
      const questions = quizBanks[modId];
      setQuizAttempts((previous) => [attempt, ...previous]);
      setLastResult({
        type: 'quiz',
        attempt,
        questions,
        moduleTitle: courseModules.find((module) => module.id === modId)?.title,
      });
      setDatabaseError('');
      setActiveView('results');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const handleStartExam = async () => {
    const session = inProgressExam || { answers: {}, timeLeft: 75 * 60 };
    try {
      await apiRequest('/exam-progress', {
        method: 'PUT',
        body: session,
      });
      setInProgressExam(session);
      setDatabaseError('');
      setActiveView('exam');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const handleSaveExamProgress = async (answers, timeLeft) => {
    const progress = { answers, timeLeft };
    try {
      await apiRequest('/exam-progress', { method: 'PUT', body: progress });
      setInProgressExam(progress);
      setDatabaseError('');
      return true;
    } catch (error) {
      setDatabaseError(error.message);
      return false;
    }
  };

  const handleSubmitExam = async (answersMap, timeRemaining) => {
    try {
      const attempt = await apiRequest<ExamAttempt>('/exam-attempts', {
        method: 'POST',
        body: { answers: answersMap, timeUsedSeconds: 75 * 60 - timeRemaining },
      });
      setExamAttempts((previous) => [attempt, ...previous]);
      setInProgressExam(null);
      setLastResult({
        type: 'exam',
        attempt,
        questions: finalExamQuestions,
        moduleTitle: 'Comprehensive Logic Gates Final Exam',
      });
      setDatabaseError('');
      setActiveView('results');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const saveUserSettings = async (nextDarkMode, nextSidebarCollapsed) => {
    if (!currentUser) return;
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        body: { darkMode: nextDarkMode, sidebarCollapsed: nextSidebarCollapsed },
      });
      setDatabaseError('');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const updateDarkMode = (nextDarkMode) => {
    setDarkMode(nextDarkMode);
    saveUserSettings(nextDarkMode, sidebarCollapsed);
  };

  const updateSidebarCollapsed = (nextCollapsed) => {
    setSidebarCollapsed(nextCollapsed);
    saveUserSettings(darkMode, nextCollapsed);
  };

  const handleAddEvent = async (event) => {
    try {
      const saved = await apiRequest<CalendarEvent>('/events', { method: 'POST', body: event });
      setEvents((previous) => [saved, ...previous]);
      setDatabaseError('');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await apiRequest(`/events/${eventId}`, { method: 'DELETE' });
      setEvents((previous) => previous.filter((event) => event.id !== eventId));
      setDatabaseError('');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const handleUpdateStudent = async (studentId, updates) => {
    try {
      const saved = await apiRequest<AppUser>(`/users/${encodeURIComponent(studentId)}`, {
        method: 'PUT',
        body: updates,
      });
      setUsers((previous) => previous.map((user) => (user.id === studentId ? saved : user)));
      setDatabaseError('');
      return saved;
    } catch (error) {
      setDatabaseError(error.message);
      throw error;
    }
  };

  const handleGrantRetake = async (studentId) => {
    try {
      const result = await apiRequest<{ retakeGrants: number }>(`/users/${encodeURIComponent(studentId)}/retakes`, { method: 'POST' });
      setUsers((previous) => previous.map((user) => (
        user.id === studentId ? { ...user, retakeGrants: result.retakeGrants } : user
      )));
      setDatabaseError('');
      return result;
    } catch (error) {
      setDatabaseError(error.message);
      throw error;
    }
  };

  const handleChangePassword = async (currentPassword, newPassword) => {
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      });
      setDatabaseError('');
      return { ok: true };
    } catch (error) {
      setDatabaseError(error.message);
      return { ok: false, error: error.message };
    }
  };

  const handleAddMemo = async (text, lessonTag) => {
    try {
      const memo = await apiRequest<StudyMemo>('/memos', { method: 'POST', body: { text, lessonTag } });
      setMemos((previous) => [memo, ...previous]);
      setDatabaseError('');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  const handleDeleteMemo = async (memoId) => {
    try {
      await apiRequest(`/memos/${memoId}`, { method: 'DELETE' });
      setMemos((previous) => previous.filter((memo) => memo.id !== memoId));
      setDatabaseError('');
    } catch (error) {
      setDatabaseError(error.message);
    }
  };

  // ==========================================================================
  // RENDER PUBLIC LANDING PAGE WHEN NOT LOGGED IN
  // ==========================================================================
  if (!apiReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3EC] text-[#0B5B46]">
        <p className="text-sm font-bold">Connecting to the learning database…</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <LandingPage
          darkMode={darkMode}
          setDarkMode={updateDarkMode}
          authModal={authModal}
          setAuthModal={setAuthModal}
          signupRoleHint={signupRoleHint}
          setSignupRoleHint={setSignupRoleHint}
          infoModal={infoModal}
          setInfoModal={setInfoModal}
          modules={courseModules}
          databaseError={databaseError}
          onLogin={handleLogin}
          onActivate={handleActivate}
        />
      </div>
    );
  }

  // First name for greeting ("Hello, Juan." / "Hello, John.")
  const firstName = currentUser.fullName.split(' ')[0];
  const isTeacher = currentUser.role === 'teacher';

  return (
    <div className={`min-h-screen flex transition-colors duration-200 ${darkMode ? 'dark bg-[#0C1613] text-slate-100' : 'bg-[#F5F3EC] text-slate-800'}`}>
      {/* ====================================================================
          COLLAPSIBLE LEFT SIDEBAR (Matches Wireframe Expanded & Minimized)
      ==================================================================== */}
      <aside
        className={`${
          sidebarCollapsed ? 'w-20' : 'w-52'
        } my-2 ml-2 shrink-0 overflow-hidden rounded-[1.75rem] bg-[#0B5B46] dark:bg-[#083D2F] text-white flex flex-col justify-between transition-all duration-300 shadow-xl z-30`}
      >
        <div>
          {/* Brand Header */}
          <div
            className={`relative flex flex-col items-center border-b border-white/10 ${
              sidebarCollapsed
                ? 'h-24 justify-center gap-1 px-2 py-2'
                : 'h-36 justify-center px-4'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-[#F0F0E9] flex items-center justify-center shrink-0 shadow-sm">
              <LogicGateLogo className="w-8 h-7" />
            </div>
            {!sidebarCollapsed && (
              <span className="mt-2 text-[10px] font-extrabold tracking-[0.18em] text-emerald-100/90">
                LOGIC GATES
              </span>
            )}
            <button
              onClick={() => updateSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Minimize Sidebar'}
              aria-label={sidebarCollapsed ? 'Expand Sidebar' : 'Minimize Sidebar'}
              className={`${
                sidebarCollapsed ? 'p-1' : 'absolute top-3 right-2 p-1.5'
              } shrink-0 rounded-lg border border-white/15 text-emerald-100 transition hover:bg-white/15`}
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 mt-2 space-y-1.5">
            <SidebarItem
              icon={<Layers className="w-5 h-5" />}
              label="Dashboard"
              active={activeView === 'dashboard'}
              collapsed={sidebarCollapsed}
              onClick={() => setActiveView('dashboard')}
            />
            <SidebarItem
              icon={<BookOpen className="w-5 h-5" />}
              label="Modules"
              active={activeView === 'modules' || activeView === 'lesson'}
              collapsed={sidebarCollapsed}
              onClick={() => setActiveView('modules')}
            />
            <SidebarItem
              icon={<CheckSquare className="w-5 h-5" />}
              label="Assessments"
              active={['assessments', 'flashcard-study', 'quiz', 'exam', 'results', 'review'].includes(activeView)}
              collapsed={sidebarCollapsed}
              onClick={() => setActiveView('assessments')}
            />
            <SidebarItem
              icon={<Calendar className="w-5 h-5" />}
              label="Schedule"
              active={activeView === 'schedule'}
              collapsed={sidebarCollapsed}
              onClick={() => setActiveView('schedule')}
            />
            {isTeacher && (
              <SidebarItem
                icon={<User className="w-5 h-5" />}
                label="Your Students"
                active={activeView === 'students'}
                collapsed={sidebarCollapsed}
                onClick={() => setActiveView('students')}
              />
            )}
            <SidebarItem
              icon={<Settings className="w-5 h-5" />}
              label="Settings"
              active={activeView === 'settings'}
              collapsed={sidebarCollapsed}
              onClick={() => setActiveView('settings')}
            />
          </nav>
        </div>

        {/* Bottom User Role Pill & Logout */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 rounded-xl bg-white/10 text-xs">
              <div className="text-emerald-200 uppercase tracking-wider text-[10px] font-semibold">
                {isTeacher ? 'Instructor Portal' : 'Student Portal'}
              </div>
              <div className="font-semibold truncate mt-0.5">{currentUser.fullName}</div>
              <div className="text-emerald-200/75 font-mono text-[11px]">{currentUser.id}</div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-rose-500/80 text-white text-sm font-medium transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* ====================================================================
          MAIN CONTENT AREA
      ==================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-[4.5rem] px-4 md:px-6 flex items-center justify-between border-b border-[#DCE5E0] dark:border-slate-800 bg-white/80 dark:bg-[#111F1B]/90 backdrop-blur-md sticky top-0 z-20">
          {['flashcard-study', 'quiz', 'exam', 'results', 'review'].includes(activeView) ? (
            <div className="flex-1" />
          ) : (
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#0B5B46] dark:text-emerald-400">
                Hello, {firstName}.
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                {isTeacher
                  ? 'Manage student progress, exam retakes, and course announcements.'
                  : 'Welcome back to your Digital Logic Gates Computer-Aided Instruction portal.'}
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            {/* Floating Memo Quick Trigger */}
            <button
              onClick={() => setMemoOpen(!memoOpen)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                memoOpen
                  ? 'bg-[#CFA446] text-slate-900 border-[#B88E34] shadow-sm'
                  : 'bg-[#E6F0EC] dark:bg-emerald-950/60 text-[#0B5B46] dark:text-emerald-300 border-[#C8DCD3] dark:border-emerald-800 hover:bg-[#D7E8E1]'
              }`}
              title="Toggle Floating Memo Sticky Note"
            >
              <StickyNote className="w-4 h-4" />
              <span className="hidden md:inline">Memo ({memos.length})</span>
            </button>

            {/* Light / Dark Theme Toggle */}
            <button
              onClick={() => updateDarkMode(!darkMode)}
              className="p-2.5 rounded-full bg-[#E6F0EC] dark:bg-slate-800 text-[#0B5B46] dark:text-amber-300 border border-[#C8DCD3] dark:border-slate-700 hover:scale-105 transition"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Badge */}
            <button
              onClick={() => setActiveView('schedule')}
              className="relative p-2.5 rounded-full bg-[#E6F0EC] dark:bg-slate-800 text-[#0B5B46] dark:text-emerald-300 border border-[#C8DCD3] dark:border-slate-700 hover:scale-105 transition"
              title="View Announcements & Schedule"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#CFA446]" />
            </button>

            <button
              onClick={() => setActiveView('settings')}
              className="p-2.5 rounded-full bg-[#E6F0EC] dark:bg-slate-800 text-[#0B5B46] dark:text-emerald-300 border border-[#C8DCD3] dark:border-slate-700 hover:scale-105 transition"
              title="Open Profile & Settings"
              aria-label="Open Profile & Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Profile Avatar Pill */}
            <button
              onClick={() => setActiveView('settings')}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#0B5B46] text-white text-xs font-semibold shadow-sm hover:bg-[#064936] transition"
              title="View your profile"
            >
              <div className="w-8 h-8 rounded-full bg-[#CFA446] text-slate-950 font-bold flex items-center justify-center shrink-0">
                {firstName[0]}
              </div>
              <span className="hidden sm:flex flex-col items-start leading-tight">
                <span>{currentUser.fullName}</span>
                <span className="text-[9px] text-emerald-100">{isTeacher ? 'Teacher' : 'Student'}</span>
              </span>
            </button>
          </div>
        </header>

        {/* View Router Switch */}
        <main className="flex-1 p-4 md:p-5 lg:p-6 max-w-7xl w-full mx-auto">
          {databaseError && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
              {databaseError}
            </div>
          )}
          {activeView === 'dashboard' && !isTeacher && (
            <StudentDashboardView
              modules={courseModules}
              quizAttempts={studentQuizAttempts}
              examAttempts={studentExamAttempts}
              events={events}
              memos={memos}
              onOpenMemo={() => setMemoOpen(true)}
              onOpenLesson={(modId) => {
                setSelectedModuleId(modId);
                setActiveView('lesson');
              }}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'dashboard' && isTeacher && (
            <TeacherDashboardView
              users={users}
              quizAttempts={quizAttempts}
              examAttempts={examAttempts}
              events={events}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'modules' && (
            <ModulesListView
              modules={courseModules}
              quizAttempts={studentQuizAttempts}
              isTeacher={isTeacher}
              onOpenLesson={(modId) => {
                setSelectedModuleId(modId);
                setActiveView('lesson');
              }}
              onStartQuiz={handleStartQuiz}
            />
          )}

          {activeView === 'lesson' && (
            <LessonPlayerView
              module={courseModules.find((m) => m.id === selectedModuleId) || courseModules[0]}
              allModules={courseModules}
              onSelectModule={setSelectedModuleId}
              onBack={() => setActiveView('modules')}
              onTakeQuiz={() => handleStartQuiz(selectedModuleId)}
              onOpenMemo={() => setMemoOpen(true)}
            />
          )}

          {activeView === 'assessments' && (
            <AssessmentsHubView
              modules={courseModules}
              flashcards={courseFlashcards}
              knownFlashcardIds={currentUser ? flashcardProgressByUser[currentUser.id] || [] : []}
              quizAttempts={studentQuizAttempts}
              examAttempts={studentExamAttempts}
              examEligibility={examEligibility}
              inProgressExam={inProgressExam}
              isTeacher={isTeacher}
              onOpenFlashcard={(card) => {
                setSelectedFlashcardId(card.id);
                setSelectedFlashcardTopic(card.topic);
                setActiveView('flashcard-study');
              }}
              onStartQuiz={handleStartQuiz}
              onStartExam={handleStartExam}
              onViewAttempt={(attempt, type) => {
                setLastResult({
                  type,
                  attempt,
                  questions: type === 'quiz' ? quizBanks[attempt.moduleId] : finalExamQuestions,
                  moduleTitle:
                    type === 'quiz'
                      ? courseModules.find((m) => m.id === attempt.moduleId)?.title
                      : 'Comprehensive Logic Gates Final Exam',
                });
                setActiveView('results');
              }}
            />
          )}

          {activeView === 'flashcard-study' && (
            <FlashcardStudyView
              flashcards={courseFlashcards.filter((card) => card.topic === selectedFlashcardTopic)}
              modules={courseModules}
              initialCardId={selectedFlashcardId}
              knownFlashcardIds={currentUser ? flashcardProgressByUser[currentUser.id] || [] : []}
              starredFlashcardIds={starredFlashcardIds}
              onProgressChange={updateFlashcardProgress}
              onToggleStar={updateFlashcardStar}
              onBack={() => setActiveView('assessments')}
            />
          )}

          {activeView === 'quiz' && (
            <QuizRunnerView
              module={courseModules.find((m) => m.id === selectedModuleId) || courseModules[0]}
              questions={quizBanks[selectedModuleId] || quizBanks[1]}
              onCancel={() => setActiveView('assessments')}
              onSubmit={(answers, timeUsedSeconds) =>
                handleSubmitQuiz(selectedModuleId, answers, timeUsedSeconds)
              }
            />
          )}

          {activeView === 'exam' && (
            <ExamRunnerView
              questions={finalExamQuestions}
              session={inProgressExam || { answers: {}, timeLeft: 75 * 60 }}
              onSaveProgress={handleSaveExamProgress}
              onSubmit={handleSubmitExam}
              onExit={() => setActiveView('assessments')}
            />
          )}

          {activeView === 'results' && lastResult && (
            <ResultsView
              result={lastResult}
              onReview={() => setActiveView('review')}
              onBackToAssessments={() => setActiveView('assessments')}
              onRetakeQuiz={() => handleStartQuiz(lastResult.attempt.moduleId)}
            />
          )}

          {activeView === 'review' && lastResult && (
            <AnswerReviewView
              result={lastResult}
              onBackToResults={() => setActiveView('results')}
              onBackToAssessments={() => setActiveView('assessments')}
            />
          )}

          {activeView === 'schedule' && (
            <ScheduleCalendarView
              events={events}
              isTeacher={isTeacher}
              teacherName={currentUser.fullName}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
            />
          )}

          {activeView === 'students' && isTeacher && (
            <ManageStudentsView
              users={users}
              quizAttempts={quizAttempts}
              examAttempts={examAttempts}
              onUpdateStudent={handleUpdateStudent}
              onGrantRetake={handleGrantRetake}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              user={currentUser}
              darkMode={darkMode}
              setDarkMode={updateDarkMode}
              onChangePassword={handleChangePassword}
            />
          )}
        </main>
      </div>

      {/* ====================================================================
          GLOBAL FLOATING MEMO WIDGET (Accessible throughout lessons & dashboards)
      ==================================================================== */}
      {memoOpen && (
        <FloatingMemoWidget
          memos={memos}
          currentLessonTag={
            activeView === 'lesson'
              ? `Module ${courseModules.find((m) => m.id === selectedModuleId)?.code}`
              : 'General Note'
          }
          onClose={() => setMemoOpen(false)}
          onAddMemo={handleAddMemo}
          onDeleteMemo={handleDeleteMemo}
        />
      )}
    </div>
  );
}