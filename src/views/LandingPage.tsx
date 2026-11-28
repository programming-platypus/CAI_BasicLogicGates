import { useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { LogicGateLogo } from '../components/LogicGateGraphics';

// ----------------------------------------------------------------------------
// ENTRANCE PAGE + SIGN UP + WELCOME BACK CARDS (Exact Wireframe Match)
// ----------------------------------------------------------------------------
export function AuthCardWaveFooter() {
  return (
    <svg
      viewBox="0 0 420 44"
      preserveAspectRatio="none"
      className="w-full h-11 block mt-4 pointer-events-none select-none"
    >
      <path
        d="M-10,16 Q105,34 210,18 T430,18"
        fill="none"
        stroke="#036647"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M-10,30 Q105,46 210,31 T430,31"
        fill="none"
        stroke="#036647"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
    </svg>
  );
}



export function LandingPage({
  darkMode,
  setDarkMode,
  authModal,
  setAuthModal,
  signupRoleHint,
  setSignupRoleHint,
  infoModal,
  setInfoModal,
  modules,
  databaseError,
  onLogin,
  onActivate,
}) {
  // Sign-in and account activation form state.
  // Sign in with an account identifier or full name and its password.
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Create an Account (Sign up / Activate)
  const [actName, setActName] = useState('');
  const [actId, setActId] = useState('');
  const [actEmail, setActEmail] = useState('');
  const [actPass, setActPass] = useState('');
  const [actConfirmPass, setActConfirmPass] = useState('');
  const [actError, setActError] = useState('');
  const [activationSubmitting, setActivationSubmitting] = useState(false);

  const openSignUpForRole = (role) => {
    setSignupRoleHint(role);
    setActError('');
    if (role === 'student') {
      setActName('');
      setActId('');
      setActEmail('');
    } else {
      setActName('');
      setActId('');
      setActEmail('');
    }
    setActPass('');
    setActConfirmPass('');
    setAuthModal('activate');
  };

  const submitAlternativeLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    try {
      const result = await onLogin(loginId, loginPass);
      if (!result.ok) setLoginError(result.error);
    } finally {
      setLoginSubmitting(false);
    }
  };

  const submitActivate = async (e) => {
    e.preventDefault();
    if (actPass.length < 12) {
      setActError('Password must be at least 12 characters long.');
      return;
    }
    if (actPass !== actConfirmPass) {
      setActError('Password and Confirm Password do not match.');
      return;
    }
    setActError('');
    setActivationSubmitting(true);
    try {
      const result = await onActivate(actId, actName, actEmail, actPass);
      if (!result.ok) setActError(result.error);
    } finally {
      setActivationSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F0E8] dark:bg-[#0D1714] text-[#2B302C] dark:text-slate-100 flex flex-col justify-between p-2 sm:p-4 lg:p-5">
      {/* Outer Framed Entrance Canvas matching the exact wireframe border */}
      <div className="relative isolate flex min-h-[calc(100svh-1rem)] w-full max-w-[1600px] mx-auto flex-col overflow-hidden rounded-[1.5rem] border border-[#C9D3CA] bg-[#F5F3EC] shadow-[0_24px_70px_rgba(29,48,38,0.12)] dark:border-emerald-900 dark:bg-[#101D19] sm:min-h-[calc(100svh-2rem)] lg:min-h-[calc(100svh-2.5rem)]">
        {databaseError && (
          <div role="alert" className="mx-5 mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {databaseError}
          </div>
        )}
        {/* ==================================================================
            TOP ASYMMETRIC EMERALD PILL HEADER + SECONDARY ACCENT BAR + LOG IN
        ================================================================== */}
        <header className="w-full pt-0 pr-5 sm:pr-10 flex items-start justify-between gap-4 z-20">
          {/* Left Asymmetric Double-Bar Stack */}
          <div className="w-[74%] sm:w-[72%] max-w-[1040px]">
            {/* Main Rounded-Right Emerald Pill Bar */}
            <div className="bg-[#036647] text-white rounded-r-full pl-4 sm:pl-8 pr-5 sm:pr-10 py-3 sm:py-3.5 flex items-center justify-between gap-3 shadow-[0_10px_28px_rgba(3,102,71,0.18)] transition-shadow duration-300 hover:shadow-[0_14px_34px_rgba(3,102,71,0.24)]">
              {/* Circular Logic Gate Emblem + LOGIC GATES Title */}
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#DCE2DF] flex items-center justify-center shrink-0 shadow-inner">
                  <LogicGateLogo className="w-6 h-5" color="#036647" />
                </div>
                <span className="font-black tracking-wide text-base sm:text-xl lg:text-2xl uppercase">
                  LOGIC GATES
                </span>
              </div>

              {/* Navigation Links inside Emerald Bar */}
              <nav className="hidden md:flex items-center gap-8 lg:gap-12 text-xs sm:text-sm font-bold text-white/95">
                <button
                  onClick={() => setInfoModal('about')}
                  className="hover:text-[#E5C158] transition cursor-pointer"
                >
                  About this Page
                </button>
                <button
                  onClick={() => setInfoModal('outline')}
                  className="hover:text-[#E5C158] transition cursor-pointer"
                >
                  Course Outline
                </button>
              </nav>
            </div>

            {/* Secondary Thin Emerald Horizontal Accent Bar underneath */}
            <div className="mt-2.5 w-[84%] h-3.5 bg-[#036647] rounded-r-full" />
          </div>

          {/* Top-Right Outlined LOG IN Button + Theme Toggle */}
          <div className="pt-4 sm:pt-5 flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-md border border-[#2B302C]/40 dark:border-slate-600 text-[#2B302C] dark:text-amber-300 hover:bg-black/5 transition"
              title="Toggle Light/Dark Theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                setLoginError('');
                setAuthModal('login');
              }}
              className="px-6 sm:px-8 py-2 rounded-md border-[1.5px] border-[#2B302C] dark:border-emerald-400 bg-transparent hover:bg-[#036647] hover:text-white hover:border-[#036647] text-[#2B302C] dark:text-white font-extrabold text-xs tracking-wider uppercase transition cursor-pointer"
            >
              LOG IN
            </button>
          </div>
        </header>

        {/* ==================================================================
            DECORATIVE CORNER CIRCLES & PCB CIRCUIT TRACES (EXACT WIREFRAME)
        ================================================================== */}
        {/* Bottom-Left Overlapping Circles + Circuit Lines */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-0 select-none landing-float">
          <svg viewBox="0 0 380 260" className="w-64 sm:w-80 md:w-96 h-auto overflow-visible">
            {/* Floating Medium Emerald Circle above-right */}
            <circle cx="152" cy="82" r="38" fill="#036647" />
            {/* Large Bottom-Left Anchored Emerald Circle */}
            <circle cx="52" cy="212" r="88" fill="#036647" />
            {/* Circuit Trace Lines extending right with node dots */}
            <g stroke="#036647" strokeWidth="2.2" fill="none">
              <polyline points="125,212 225,212 238,225 278,225" />
              <polyline points="135,226 212,226 226,238 295,238" />
              <polyline points="130,240 255,240" />
            </g>
            <circle cx="278" cy="225" r="4" fill="#036647" />
            <circle cx="295" cy="238" r="4" fill="#036647" />
            <circle cx="255" cy="240" r="4" fill="#036647" />
          </svg>
        </div>

        {/* Middle-Right Anchored Circle + 3 Leftward Circuit Trace Lines */}
        <div className="pointer-events-none absolute top-[44%] right-0 -translate-y-1/2 z-0 select-none landing-float-delayed">
          <svg viewBox="0 0 320 200" className="w-52 sm:w-72 md:w-80 h-auto">
            {/* Circuit Trace Lines extending left */}
            <g stroke="#036647" strokeWidth="2.2" fill="none">
              <polyline points="240,72 135,72 118,58 76,58" />
              <polyline points="235,96 95,96 78,112 36,112" />
              <polyline points="242,122 142,122 126,136 86,136" />
            </g>
            <circle cx="76" cy="58" r="4.5" fill="#036647" />
            <circle cx="36" cy="112" r="4.5" fill="#036647" />
            <circle cx="86" cy="136" r="4.5" fill="#036647" />
            {/* Right-edge solid emerald circle */}
            <circle cx="282" cy="96" r="64" fill="#036647" />
          </svg>
        </div>

        {/* ==================================================================
            CENTER HERO SECTION ("Where Learning Starts." + TEACHERS / STUDENTS)
        ================================================================== */}
        <main className="relative z-10 flex flex-1 w-full max-w-5xl mx-auto flex-col items-center justify-center px-5 py-7 text-center sm:px-8 sm:py-10 lg:py-12 landing-rise">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D8D9CC] bg-white/65 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#17664C] shadow-sm backdrop-blur-sm dark:border-emerald-900 dark:bg-[#13231E]/80 dark:text-emerald-300 sm:text-xs">
            <LogicGateLogo className="h-3.5 w-3.5" color="#B28B20" />
            Learn digital logic by doing
          </div>
          <h1 className="text-[clamp(2.4rem,5.2vw,4.7rem)] font-black tracking-tight text-[#2B302C] dark:text-white leading-[1.05]">
            Where <span className="text-[#D4AF37]">Learning</span> Starts.
          </h1>

          <p className="mt-3 max-w-2xl text-sm sm:text-base font-semibold leading-relaxed text-[#4A514A] dark:text-slate-300">
            Interactive Digital Logic Gates, 74xx IC Datasheets &amp; K-Map CAI.
          </p>

          <h2 className="mt-7 sm:mt-8 text-xl sm:text-2xl font-black text-[#2B302C] dark:text-white">
            Sign up now!
          </h2>

          {/* Two Side-by-Side Emerald Pill CTA Buttons: TEACHERS & STUDENTS */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            <button
              onClick={() => openSignUpForRole('teacher')}
              className="min-w-[168px] px-7 py-3 rounded-xl bg-[#036647] hover:bg-[#025239] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-[0_4px_10px_rgba(3,102,71,0.3)] hover:-translate-y-1 hover:shadow-lg active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>TEACHERS</span>
              <span className="text-[10px]">▸</span>
            </button>

            <button
              onClick={() => openSignUpForRole('student')}
              className="min-w-[168px] px-7 py-3 rounded-xl bg-[#036647] hover:bg-[#025239] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-[0_4px_10px_rgba(3,102,71,0.3)] hover:-translate-y-1 hover:shadow-lg active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>STUDENTS</span>
              <span className="text-[10px]">▸</span>
            </button>
          </div>

          <p className="mt-5 text-[11px] sm:text-xs font-medium text-[#4A514A]/85 dark:text-slate-400 leading-relaxed">
            Already have an account?
            <br />
            Press Log In from the top right to continue.
          </p>

        </main>

        {/* Bottom Spacer so corner artwork breathes cleanly */}
        <div className="h-3 sm:h-4" />
      </div>

      {/* ====================================================================
          "CREATE AN ACCOUNT" (SIGN UP) MODAL — EXACT WIREFRAME CARD
      ==================================================================== */}
      {authModal === 'activate' && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-[430px] rounded-[26px] bg-[#F4F4EE] dark:bg-[#13231E] border-2 border-[#036647] shadow-2xl relative overflow-hidden">
            {/* Top-Left Overlapping Quarter Circle + Top-Right Small Circle */}
            <div className="pointer-events-none absolute -top-12 -left-12 w-36 h-36 rounded-full bg-[#036647]" />
            <div className="pointer-events-none absolute top-11 right-5 w-8 h-8 rounded-full bg-[#036647]" />

            <div className="relative z-10 px-7 pt-10 pb-2">
              <h2 className="text-center text-2xl sm:text-[26px] font-black tracking-tight text-[#2B302C] dark:text-white">
                Create an Account
              </h2>

              {/* Helper Pill to autofill pre-seeded unactivated student record */}
              <div className="mt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActName('Maria Clara Santos');
                    setActId('TUPC-26-0102');
                    setActEmail('mariaclara.santos@gsfe.tupcavite.edu.ph');
                    setActPass('student123');
                    setActConfirmPass('student123');
                    setActError('');
                  }}
                  className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#036647]/10 text-[#036647] dark:text-emerald-300 hover:bg-[#036647]/20 transition"
                >
                  Autofill Demo Pre-Seeded {signupRoleHint === 'teacher' ? 'Record' : 'Student (Maria Clara)'}
                </button>
              </div>

              {actError && (
                <div className="mt-3 p-2.5 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-bold">
                  {actError}
                </div>
              )}

              <form onSubmit={submitActivate} className="mt-5 space-y-3.5">
                {/* Row 1: Full Name (Left) + ID (Right) */}
                <div className="grid grid-cols-12 gap-2.5">
                  <div className="col-span-7">
                    <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                      Full Name:
                    </label>
                    <input
                      type="text"
                      required
                      value={actName}
                      onChange={(e) => setActName(e.target.value)}
                      placeholder="Juan Dela Cruz"
                      className="w-full px-3 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                    />
                  </div>
                  <div className="col-span-5">
                    <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                      ID:
                    </label>
                    <input
                      type="text"
                      required
                      value={actId}
                      onChange={(e) => setActId(e.target.value)}
                      placeholder="TUPC-XX-XXXX"
                      className="w-full px-3 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-mono text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                    />
                  </div>
                </div>

                {/* Row 2: Email */}
                <div>
                  <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                    Email:
                  </label>
                  <input
                    type="email"
                    required
                    value={actEmail}
                    onChange={(e) => setActEmail(e.target.value)}
                    placeholder="firstname.lastname@gsfe.tupcavite.edu.ph"
                    className="w-full px-3 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                  />
                </div>

                {/* Row 3: Password + Confirm Password */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                      Password:
                    </label>
                    <input
                      type="password"
                      required
                      minLength={12}
                      value={actPass}
                      onChange={(e) => setActPass(e.target.value)}
                      placeholder="Password"
                      className="w-full px-3 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={12}
                      value={actConfirmPass}
                      onChange={(e) => setActConfirmPass(e.target.value)}
                      placeholder="Confirm Password"
                      className="w-full px-3 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                    />
                  </div>
                </div>

                {/* Centered CANCEL & SIGN UP Buttons */}
                <div className="pt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setAuthModal(null)}
                    className="px-6 py-2 rounded-lg border border-slate-500 bg-white hover:bg-slate-100 text-[#2B302C] font-extrabold text-[11px] uppercase tracking-wider transition cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={activationSubmitting}
                    className="px-6 py-2 rounded-lg bg-[#036647] hover:bg-[#025239] disabled:opacity-60 text-white font-extrabold text-[11px] uppercase tracking-wider shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{activationSubmitting ? 'CREATING…' : 'SIGN UP'}</span>
                    <span className="text-[9px]">▸</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Bottom Double Wavy Emerald Ribbons */}
            <AuthCardWaveFooter />
          </div>
        </div>
      )}

      {/* ====================================================================
          "WELCOME BACK!" LOG IN MODAL — BOTH WIREFRAME VARIANTS
      ==================================================================== */}
      {authModal === 'login' && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-[410px] rounded-[26px] bg-[#F4F4EE] dark:bg-[#13231E] border-2 border-[#036647] shadow-2xl relative overflow-hidden">
            {/* Top-Left Overlapping Quarter Circle + Top-Right Small Circle */}
            <div className="pointer-events-none absolute -top-12 -left-12 w-36 h-36 rounded-full bg-[#036647]" />
            <div className="pointer-events-none absolute top-11 right-5 w-8 h-8 rounded-full bg-[#036647]" />

            <div className="relative z-10 px-7 pt-10 pb-2">
              <h2 className="text-center text-2xl sm:text-[26px] font-black tracking-tight text-[#2B302C] dark:text-white">
                Welcome Back!
              </h2>

              {/* < Back link matching the Alternative Login wireframe */}
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => setAuthModal(null)}
                  className="text-[11px] font-bold text-[#2B302C]/70 dark:text-slate-300 hover:text-[#036647] transition cursor-pointer"
                >
                  &lt; Back
                </button>
              </div>

              {loginError && (
                <div className="mt-2.5 p-2.5 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-bold">
                  {loginError}
                </div>
              )}

              <form onSubmit={submitAlternativeLogin} className="mt-3 space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                      Account ID or full name:
                    </label>
                    <input
                      type="text"
                      required
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder="Enter your account ID or name"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#2B302C] dark:text-slate-200 mb-1">
                      Password:
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="Password"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-400/80 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-[#036647]"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={loginSubmitting}
                      className="px-7 py-2.5 rounded-lg bg-[#036647] hover:bg-[#025239] disabled:opacity-60 text-white font-extrabold text-[11px] uppercase tracking-wider shadow-md transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{loginSubmitting ? 'SIGNING IN…' : 'LOG IN'}</span>
                      <span className="text-[9px]">▸</span>
                    </button>
                  </div>
              </form>
            </div>

            {/* Bottom Double Wavy Emerald Ribbons */}
            <AuthCardWaveFooter />
          </div>
        </div>
      )}

      {/* ====================================================================
          TOP NAVIGATION MODALS ("About this Page" & "Course Outline")
      ==================================================================== */}
      {infoModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-3xl bg-[#F4F4EE] dark:bg-[#13231E] border-2 border-[#036647] p-7 shadow-2xl relative">
            <button
              onClick={() => setInfoModal(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-black/5"
            >
              <X className="w-5 h-5" />
            </button>

            {infoModal === 'about' ? (
              <div className="space-y-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#036647] dark:text-emerald-400">
                  About This Page
                </span>
                <h3 className="text-2xl font-black text-[#2B302C] dark:text-white">
                  LOGIC GATES Computer-Aided Instruction
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Designed for Digital Electronics students and instructors, this interactive platform covers fundamental Boolean gates, 74xx TTL integrated circuit datasheets, and Karnaugh Map simplification with built-in simulators, floating study memos, topic quizzes, and a timed 75-item comprehensive examination.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#036647] dark:text-emerald-400">
                  Course Outline
                </span>
                <h3 className="text-2xl font-black text-[#2B302C] dark:text-white">
                  Fixed Curriculum Modules
                </h3>
                <div className="space-y-2.5 pt-2">
                  {modules.map((m) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-[#036647]/30"
                    >
                      <div className="text-xs font-extrabold text-[#036647] dark:text-emerald-400">
                        Module {m.code} ({m.duration})
                      </div>
                      <div className="text-sm font-bold text-[#2B302C] dark:text-white mt-0.5">
                        {m.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">{m.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
