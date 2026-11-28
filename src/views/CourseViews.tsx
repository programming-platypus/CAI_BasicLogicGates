import { useState } from 'react';
import { ArrowRight, BookOpen, Calendar, ChevronLeft, Download, FileText, StickyNote } from 'lucide-react';
import { IcPinDiagramSVG, LogicGateSymbolSVG } from '../components/LogicGateGraphics';
import { KMapGroupingGame } from './AssessmentPracticeViews';

// ----------------------------------------------------------------------------
// STUDENT DASHBOARD VIEW (Matches Wireframe Bento Grid: Charts, Course, Memo, Announcements)
// ----------------------------------------------------------------------------
export function StudentDashboardView({
  modules,
  quizAttempts,
  examAttempts,
  events,
  memos,
  onOpenMemo,
  onOpenLesson,
  onNavigate,
}) {
  const bestScores = modules.map((m) => {
    const attempts = quizAttempts.filter((a) => a.moduleId === m.id);
    if (attempts.length === 0) return 0;
    return Math.max(...attempts.map((a) => a.percentage));
  });
  const completedTopics = bestScores.filter((s) => s > 0).length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <section className="relative flex min-h-[248px] flex-col overflow-hidden rounded-[1.75rem] bg-[#036647] p-4 text-white shadow-md sm:p-5 lg:col-span-5">
          <div className="pointer-events-none absolute -right-10 -bottom-12 h-40 w-40 rounded-full border-[18px] border-white/5" />
          <div className="relative flex items-center justify-between gap-3">
            <h2 className="rounded-full bg-[#F5F3EC] px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-[#064B39] sm:text-sm">
              Current Events
            </h2>
            <button
              onClick={() => onNavigate('schedule')}
              className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-white/25"
            >
              View schedule
            </button>
          </div>

          {events.length > 0 ? (
            <div className="relative mt-4 space-y-2.5">
              {events.slice(0, 2).map((event) => (
                  <article key={event.id} className="rounded-2xl border border-white/10 bg-[#00543F]/55 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-xs font-bold sm:text-sm">{event.title}</h3>
                    <span className="shrink-0 rounded-full bg-white/15 px-2 py-1 text-[9px] font-semibold text-emerald-50">
                      {event.date}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-emerald-50/80 sm:text-[11px]">
                    {event.description}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="relative flex flex-1 flex-col items-center justify-center py-8 text-center">
              <Calendar className="h-10 w-10 text-emerald-100/80" />
              <p className="mt-3 text-sm font-semibold">There are no upcoming events.</p>
            </div>
          )}
        </section>

        <section className="rounded-[1.75rem] border border-[#D8E2DD] bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-[#13231E] sm:p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#92751C]">Course overview</p>
              <h2 className="mt-1 text-xl font-black text-[#064B39] dark:text-emerald-300">Your Learning</h2>
            </div>
            <button
              onClick={() => onNavigate('modules')}
              className="rounded-full bg-[#E6F0EC] px-3 py-2 text-[10px] font-bold text-[#0B5B46] transition hover:bg-[#D5E6DF] dark:bg-emerald-950 dark:text-emerald-300"
            >
              All modules
            </button>
          </div>
          <div className="space-y-2.5">
            {modules.map((module, index) => {
              const score = bestScores[index];
              return (
                <button
                  key={module.id}
                  onClick={() => onOpenLesson(module.id)}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-[#E7ECE6] bg-[#FBFBF7] p-2.5 text-left transition hover:border-[#9BC5B4] hover:bg-[#F4F8F3] dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
                >
                  <span                   className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    index === 0 ? 'bg-[#F3E8BD] text-[#806516]' : 'bg-[#DCEBE4] text-[#0B5B46]'
                  }`}>
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      MODULE {module.code}
                    </span>
                    <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">{module.title}</span>
                  </span>
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full p-[3px]"
                    style={{ background: `conic-gradient(#09A968 ${score * 3.6}deg, #DCE7E0 0deg)` }}
                    aria-label={`${score}% best quiz score`}
                  >
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-[#0B5B46] dark:bg-[#13231E] dark:text-emerald-300">
                      {score}%
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {completedTopics} of {modules.length} modules have quiz results.
          </p>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-[1.75rem] border border-[#D8E2DD] bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-[#13231E] sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#92751C]">Progress snapshot</p>
              <h2 className="mt-1 text-lg font-black text-[#064B39] dark:text-emerald-300">
                Your Activity on the Platform
              </h2>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Best scores by module · Passing mark 75% · Final exam {examAttempts[0] ? `${examAttempts[0].percentage}%` : 'not taken'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('assessments')}
              className="rounded-full bg-[#E6F0EC] px-3 py-2 text-[10px] font-bold text-[#0B5B46] transition hover:bg-[#D5E6DF] dark:bg-emerald-950 dark:text-emerald-300"
            >
              Assessments
            </button>
          </div>
          <div className="grid h-36 grid-cols-3 items-end gap-5 border-b border-[#E5E9E3] px-2 sm:h-40 sm:px-6 dark:border-slate-700">
            {modules.map((module, index) => {
              const score = bestScores[index];
              return (
                <div key={module.id} className="flex h-full flex-col items-center justify-end">
                  <span className="mb-2 text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                    {score ? `${score}%` : '—'}
                  </span>
                  <div className="flex h-28 w-full max-w-16 items-end overflow-hidden rounded-t-xl bg-[#EEF1EC] dark:bg-slate-800">
                    <div
                      style={{ height: `${Math.max(score, 3)}%` }}
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        score >= 75 ? 'bg-[#0B8B65]' : score > 0 ? 'bg-[#D4AF37]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                  </div>
                  <span className="my-2 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    Module {module.code}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-[#D8E2DD] bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-[#13231E] sm:p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#92751C]">Keep your notes close</p>
              <h2 className="mt-1 text-lg font-black text-[#064B39] dark:text-emerald-300">Memo</h2>
            </div>
            <button
              onClick={onOpenMemo}
              className="rounded-full bg-[#E6F0EC] px-3 py-2 text-[10px] font-bold text-[#0B5B46] transition hover:bg-[#D5E6DF] dark:bg-emerald-950 dark:text-emerald-300"
            >
              Open memo
            </button>
          </div>
          {memos.length > 0 ? (
            <div className="space-y-3">
              {memos.slice(0, 2).map((memo) => (
                <article key={memo.id} className="rounded-xl border border-dashed border-[#8EB5A3] bg-[#FBFBF7] p-3 dark:border-emerald-800 dark:bg-slate-900/50">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold text-[#0B5B46] dark:text-emerald-300">
                    <span>{memo.lessonTag}</span>
                    <span className="text-slate-400">{memo.updatedAt}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">{memo.text}</p>
                </article>
              ))}
            </div>
          ) : (
            <button
              onClick={onOpenMemo}
              className="flex min-h-32 w-full items-center justify-center rounded-xl border border-dashed border-[#8EB5A3] text-xs font-semibold text-slate-500 transition hover:bg-[#F5F8F3] dark:text-slate-400 dark:hover:bg-slate-900"
            >
              Add your first study memo
            </button>
          )}
        </section>
      </div>
    </div>
  );
}





// ----------------------------------------------------------------------------
// MODULES LIST VIEW (Fixed Curriculum from Wireframe)
// ----------------------------------------------------------------------------
export function ModulesListView({ modules, quizAttempts, isTeacher, onOpenLesson, onStartQuiz }) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#0B5B46] text-white p-7 shadow-md">
        <div className="text-xs font-bold uppercase tracking-widest text-[#E5C158]">
          Fixed Course Curriculum
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">LOGIC GATES — Course Contents</h2>
        <p className="text-xs sm:text-sm text-emerald-100/85 mt-2 max-w-2xl">
          Study each lesson module and complete its 10-item topic quiz. Completing all three topic quizzes unlocks the 75-item Final Examination.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {modules.map((mod) => {
          const attempts = quizAttempts.filter((a) => a.moduleId === mod.id);
          const best = attempts.length ? Math.max(...attempts.map((a) => a.percentage)) : null;

          return (
            <div
              key={mod.id}
              className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-[#0B5B46] text-white text-xs font-extrabold">
                    Module {mod.code}
                  </span>
                  {best !== null ? (
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        best >= 75
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      Best Quiz: {best}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">{mod.duration}</span>
                  )}
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  {mod.subtitle}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                <button
                  onClick={() => onOpenLesson(mod.id)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B5B46] hover:bg-[#084737] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Lesson
                </button>
                {!isTeacher && (
                  <button
                    onClick={() => onStartQuiz(mod.id)}
                    className="py-2.5 px-4 rounded-xl bg-[#E6F0EC] dark:bg-slate-800 text-[#0B5B46] dark:text-emerald-300 hover:bg-[#D5E6DF] text-xs font-bold transition"
                  >
                    Take Quiz
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <section className="space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#92751C]">Study resources</p>
          <h2 className="mt-1 text-xl font-extrabold text-[#064B39] dark:text-emerald-300">
            Download course materials
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Keep a copy of the lesson handouts for studying offline.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: 'Module 1: Logic Gates',
              description: 'Logic gates, truth tables, and combined logic circuits.',
              href: '/downloads/Module-1-Logic-Gates.docx',
            },
            {
              title: 'Module 1.2: IC Datasheets',
              description: 'Reading logic IC datasheets and understanding voltage levels.',
              href: '/downloads/Module-1.2-IC-Datasheets.docx',
            },
            {
              title: 'Module 1.3: Karnaugh Maps',
              description: 'Minterms, maxterms, SOP/POS, and K-map simplification.',
              href: '/downloads/Module-1.3-Karnaugh-Maps.docx',
            },
          ].map((resource) => (
            <article
              key={resource.href}
              className="flex items-start gap-3 rounded-2xl border border-[#D8E2DD] bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#13231E]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EC] text-[#0B5B46] dark:bg-emerald-950 dark:text-emerald-300">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white">{resource.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {resource.description}
                </p>
                <a
                  href={resource.href}
                  download
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#0B5B46] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#084737]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download DOCX
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}





// ----------------------------------------------------------------------------
// INTERACTIVE LESSON PLAYER (Includes Live Logic Gate Sandbox + SVG 74xx IC Explorer + K-Map Visualizer)
// ----------------------------------------------------------------------------
export function LessonPlayerView({ module, allModules, onSelectModule, onBack, onTakeQuiz, onOpenMemo }) {
  // Interactive Gate Simulator State (for Module 1.1)
  const [simGate, setSimGate] = useState('AND');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);

  // Interactive 74xx IC Datasheet Explorer State (for Module 1.2)
  const [selectedIc, setSelectedIc] = useState('7408');
  const [selectedPin, setSelectedPin] = useState(3);

  const computeGateOutput = () => {
    switch (simGate) {
      case 'AND': return inA & inB;
      case 'OR': return inA | inB;
      case 'NOT': return inA ? 0 : 1;
      case 'NAND': return inA & inB ? 0 : 1;
      case 'NOR': return inA | inB ? 0 : 1;
      case 'XOR': return inA ^ inB;
      case 'XNOR': return inA ^ inB ? 0 : 1;
      default: return 0;
    }
  };

  const getPinDescription = (ic, pin) => {
    if (pin === 14) return 'Pin 14 (VCC): Positive +5V DC Power Supply';
    if (pin === 7) return 'Pin 7 (GND): Circuit Ground (0V Reference)';
    if (ic === '7404') {
      const inputs = [1, 3, 5, 9, 11, 13];
      return inputs.includes(pin)
        ? `Pin ${pin}: Inverter INPUT (A)`
        : `Pin ${pin}: Inverted OUTPUT (Y = A')`;
    }
    if (ic === '7402') {
      const outputs = [1, 4, 10, 13];
      return outputs.includes(pin)
        ? `Pin ${pin}: NOR Gate OUTPUT (Y)`
        : `Pin ${pin}: NOR Gate INPUT`;
    }
    const outputs = [3, 6, 8, 11];
    return outputs.includes(pin)
      ? `Pin ${pin}: Gate OUTPUT (Y)`
      : `Pin ${pin}: Gate INPUT`;
  };

  return (
    <div className="space-y-6">
      {/* Top Lesson Breadcrumb & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-[#0B5B46] dark:text-emerald-400 hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Course Contents
        </button>

        <div className="flex items-center gap-2">
          {allModules.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelectModule(m.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                m.id === module.id
                  ? 'bg-[#0B5B46] text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Lesson {m.code}
            </button>
          ))}
        </div>
      </div>

      {/* Main Lesson Card */}
      <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 md:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#CFA446]">
              Module {module.code}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {module.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{module.summary}</p>
          </div>
          <button
            onClick={onOpenMemo}
            className="px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300/70 dark:border-amber-700 text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <StickyNote className="w-4 h-4" />
            Take Floating Note
          </button>
        </div>

        {/* Lesson Sections */}
        <div className="space-y-6">
          {module.sections.map((sec, i) => (
            <div key={i} className="space-y-2.5">
              <h3 className="text-base font-extrabold text-[#0B5B46] dark:text-emerald-400">
                {sec.heading}
              </h3>
              {sec.body && (
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {sec.body}
                </p>
              )}
              {sec.bullets && (
                <ul className="space-y-2 pl-4">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0B5B46] dark:bg-emerald-400 mt-2 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {sec.table && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 mt-3">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0B5B46] text-white">
                      <tr>
                        <th className="p-3">Symbol</th>
                        <th className="p-3">Parameter Name</th>
                        <th className="p-3">Simple Meaning</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {sec.table.map((row) => (
                        <tr key={row.sym} className="bg-slate-50/50 dark:bg-slate-900/40">
                          <td className="p-3 font-mono font-extrabold text-[#0B5B46] dark:text-emerald-400">{row.sym}</td>
                          <td className="p-3 font-bold">{row.name}</td>
                          <td className="p-3 text-slate-600 dark:text-slate-300">{row.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ====================================================================
            INTERACTIVE VISUAL WIDGET PER MODULE
        ==================================================================== */}
        {module.id === 1 && (
          <div className="rounded-2xl bg-[#F4F8F6] dark:bg-slate-900/80 border border-[#C8DCD3] dark:border-slate-700 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="text-sm font-extrabold text-[#0B5B46] dark:text-emerald-400">
                  Interactive Logic Gate Simulator
                </h4>
                <p className="text-xs text-slate-500">Select a gate and toggle inputs A & B to observe live output F.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSimGate(g)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      simGate === g
                        ? 'bg-[#0B5B46] text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-3">
              <div className="flex sm:flex-col gap-3">
                <button
                  onClick={() => setInA(inA ? 0 : 1)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition ${
                    inA
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                  }`}
                >
                  Input A: {inA} ({inA ? 'HIGH' : 'LOW'})
                </button>
                {simGate !== 'NOT' && (
                  <button
                    onClick={() => setInB(inB ? 0 : 1)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition ${
                      inB
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    Input B: {inB} ({inB ? 'HIGH' : 'LOW'})
                  </button>
                )}
              </div>

              <LogicGateSymbolSVG
                gate={simGate}
                inputA={inA}
                inputB={inB}
                output={computeGateOutput()}
              />

              <div className="text-center px-5 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] uppercase font-bold text-slate-400">Output F</div>
                <div className={`text-3xl font-extrabold mt-0.5 ${computeGateOutput() ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {computeGateOutput()}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {computeGateOutput() ? 'HIGH (5V)' : 'LOW (0V)'}
                </div>
              </div>
            </div>
          </div>
        )}

        {module.id === 2 && (
          <div className="rounded-2xl bg-[#F4F8F6] dark:bg-slate-900/80 border border-[#C8DCD3] dark:border-slate-700 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="text-sm font-extrabold text-[#0B5B46] dark:text-emerald-400">
                  Interactive 74xx 14-Pin DIP IC Explorer (Vector SVG)
                </h4>
                <p className="text-xs text-slate-500">
                  Select an IC chip below and click any pin (1–14) on the diagram to inspect its function.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['7408', '7432', '7404', '7400', '7402', '7486'].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => setSelectedIc(chip)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      selectedIc === chip
                        ? 'bg-[#0B5B46] text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <IcPinDiagramSVG
                type={selectedIc}
                interactivePin={selectedPin}
                onPinClick={(p) => setSelectedPin(p)}
              />
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#CFA446]">
                  Selected Pin Inspector
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {getPinDescription(selectedIc, selectedPin)}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Notice the semicircular notch on the left edge: counting counter-clockwise from bottom-left gives Pin 1 through Pin 7 (GND), and top-right gives Pin 8 through Pin 14 (VCC).
                </p>
              </div>
            </div>
          </div>
        )}

        {module.id === 3 && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#C8DCD3] bg-[#F4F8F6] p-5 dark:border-slate-700 dark:bg-slate-900/80">
              <h4 className="mb-1 text-sm font-extrabold text-[#0B5B46] dark:text-emerald-400">
                Worked Example: F(A, B, C) = Σm(1, 3, 4, 6)
              </h4>
              <p className="mb-4 text-xs text-slate-600 dark:text-slate-300">
                Put 1s in the listed minterm cells. The green pair is side-by-side; the amber pair touches across the map’s left and right edges.
              </p>
              <div className="overflow-x-auto">
                <table className="mx-auto w-full max-w-md border-collapse text-center text-xs">
                  <thead>
                    <tr className="bg-[#0B5B46] text-white">
                      <th className="border border-emerald-700 p-2.5">A \ BC</th>
                      <th className="border border-emerald-700 p-2.5 font-mono">00</th>
                      <th className="border border-emerald-700 p-2.5 font-mono">01</th>
                      <th className="border border-emerald-700 p-2.5 font-mono">11</th>
                      <th className="border border-emerald-700 p-2.5 font-mono">10</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 bg-slate-100 p-2.5 font-mono font-bold dark:border-slate-700 dark:bg-slate-800">A=0</td>
                      <td className="border border-slate-300 p-2.5 dark:border-slate-700">0 (m0)</td>
                      <td className="border border-slate-300 bg-emerald-100 p-2.5 font-extrabold text-emerald-800 dark:border-slate-700 dark:bg-emerald-900/50 dark:text-emerald-300">1 (m1)</td>
                      <td className="border border-slate-300 bg-emerald-100 p-2.5 font-extrabold text-emerald-800 dark:border-slate-700 dark:bg-emerald-900/50 dark:text-emerald-300">1 (m3)</td>
                      <td className="border border-slate-300 p-2.5 dark:border-slate-700">0 (m2)</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 bg-slate-100 p-2.5 font-mono font-bold dark:border-slate-700 dark:bg-slate-800">A=1</td>
                      <td className="border border-slate-300 bg-amber-100 p-2.5 font-extrabold text-amber-800 dark:border-slate-700 dark:bg-amber-900/40 dark:text-amber-300">1 (m4)</td>
                      <td className="border border-slate-300 p-2.5 dark:border-slate-700">0 (m5)</td>
                      <td className="border border-slate-300 p-2.5 dark:border-slate-700">0 (m7)</td>
                      <td className="border border-slate-300 bg-amber-100 p-2.5 font-extrabold text-amber-800 dark:border-slate-700 dark:bg-amber-900/40 dark:text-amber-300">1 (m6)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <p className="rounded-xl bg-emerald-100/70 p-3 text-[11px] leading-relaxed text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100">
                  <strong>Green pair, m1 and m3:</strong> 001 and 011. A=0 and C=1 stay fixed; B changes, so drop B → <strong>A′C</strong>.
                </p>
                <p className="rounded-xl bg-amber-100/70 p-3 text-[11px] leading-relaxed text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
                  <strong>Amber pair, m4 and m6:</strong> 100 and 110. A=1 and C=0 stay fixed; B changes, so drop B → <strong>AC′</strong>.
                </p>
              </div>
              <div className="mt-3 text-center text-xs font-bold text-slate-700 dark:text-slate-300">
                Simplified SOP: <span className="font-mono text-[#0B5B46] dark:text-emerald-400">F = A′C + AC′</span>
              </div>
            </div>
            <KMapGroupingGame />
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Ready to test your knowledge on Module {module.code}?</span>
          <button
            onClick={onTakeQuiz}
            className="px-6 py-3 rounded-xl bg-[#0B5B46] hover:bg-[#084737] text-white font-bold text-xs flex items-center gap-2 shadow-md transition"
          >
            Start 10-Item Topic Quiz
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
