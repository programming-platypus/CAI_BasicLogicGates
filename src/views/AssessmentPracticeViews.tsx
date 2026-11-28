import { Fragment, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Eye,
  Lightbulb,
  Lock,
  RotateCcw,
  Shuffle,
  Star,
  Unlock,
  X,
} from 'lucide-react';
import { FLASHCARD_TOPICS, FLASHCARD_TOPIC_DETAILS } from '../course-data.js';
import { IcPinDiagramSVG, LogicGateLogo } from '../components/LogicGateGraphics';
import { formatTimer } from '../utils/time';


// ----------------------------------------------------------------------------
// ASSESSMENTS HUB (Flashcards + 3 Topic Quizzes + Locked/Unlocked 75-Item Exam)
// ----------------------------------------------------------------------------
export function AssessmentsHubView({
  modules,
  flashcards,
  knownFlashcardIds,
  quizAttempts,
  examAttempts,
  examEligibility,
  inProgressExam,
  isTeacher,
  onOpenFlashcard,
  onStartQuiz,
  onStartExam,
  onViewAttempt,
}) {
  const openTopic = (topic) => {
    const firstCard = flashcards.find((card) => card.topic === topic);
    if (!firstCard) {
      throw new Error(`Flashcard topic "${topic}" has no cards.`);
    }
    onOpenFlashcard(firstCard);
  };

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-2xl font-black text-[#0B5B46] dark:text-emerald-400">
          Review your learnings
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Test your knowledge—or study to recall your memory.
        </p>
      </header>

      <section>
        <div className="relative mb-3 flex items-center justify-center">
          <h3 className="flex items-center gap-2 text-lg font-black text-slate-900 underline decoration-2 underline-offset-4 dark:text-white">
            <LogicGateLogo className="h-5 w-5" color="#CFA446" />
            Flashcards
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FLASHCARD_TOPICS.map((topic, index) => {
            const details = FLASHCARD_TOPIC_DETAILS[topic];
            const topicFlashcards = flashcards.filter((card) => card.topic === topic);
            const count = topicFlashcards.length;
            const completedCount = topicFlashcards.filter((card) => knownFlashcardIds.includes(card.id)).length;
            const progressPercent = count ? Math.round((completedCount / count) * 100) : 0;
            return (
              <button
                key={topic}
                onClick={() => openTopic(topic)}
                className={`group relative flex min-h-32 flex-col justify-between overflow-hidden rounded-2xl border-2 bg-[#00684F] p-3 text-left text-white shadow-md transition duration-200 hover:-translate-y-1 hover:bg-[#00543F] hover:shadow-lg ${
                  index === 0 ? 'border-[#D4AF37]' : 'border-transparent'
                }`}
                aria-label={`Study ${details.title}, ${count} flashcards`}
              >
                <span className="text-[9px] font-extrabold uppercase tracking-wide text-emerald-100">
                  Module {details.module} · {completedCount}/{count} known
                </span>
                <span>
                  <span className="block text-sm font-extrabold uppercase leading-snug sm:text-base">
                    {details.title}
                  </span>
                  <span className="mt-1 block text-[9px] leading-relaxed text-emerald-50/85">
                    {details.description}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-[9px] font-semibold text-emerald-100/80">
                  <span
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/70"
                    role="progressbar"
                    aria-label={`${details.title} flashcard progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    title={`${completedCount} of ${count} flashcards known`}
                  >
                    <span
                      className="block h-full rounded-full bg-[#D4AF37] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </span>
                  <span className="w-8 text-right">{progressPercent}%</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-center">
          <h3 className="flex items-center gap-2 text-lg font-black text-slate-900 underline decoration-2 underline-offset-4 dark:text-white">
            <LogicGateLogo className="h-5 w-5" color="#CFA446" />
            Assessments
          </h3>
        </div>

        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#E6E7E2] px-3 py-2 text-[10px] dark:bg-slate-800">
          <span className={`flex items-center gap-1.5 font-bold ${
            examEligibility.unlocked ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'
          }`}>
            {examEligibility.unlocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            Final Exam · 75 items · 75 mins — {examEligibility.reason}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {examAttempts.length > 0 && (
              <button
                onClick={() => onViewAttempt(examAttempts[0], 'exam')}
                className="font-bold text-[#0B5B46] underline dark:text-emerald-300"
              >
                Review latest exam
              </button>
            )}
            <button
              disabled={!examEligibility.unlocked}
              onClick={onStartExam}
              title={examEligibility.unlocked ? 'Start the comprehensive final exam' : examEligibility.reason}
              className={`rounded-lg px-3 py-2 text-[10px] font-extrabold text-white transition ${
                examEligibility.unlocked
                  ? 'bg-[#F45B5B] hover:bg-[#E34A4A]'
                  : 'cursor-not-allowed bg-[#F45B5B]/50'
              }`}
            >
              {inProgressExam ? 'Resume Exam' : isTeacher ? 'Preview Exam' : 'Take Final Exam'}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {modules.map((module) => {
            const latest = quizAttempts.find((attempt) => attempt.moduleId === module.id);
            const score = latest?.percentage || 0;
            return (
              <div
                key={module.id}
                className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[#BFC9C0] bg-[#E6E7E2] px-3 py-2 dark:border-slate-700 dark:bg-slate-800 sm:grid-cols-[minmax(120px,1fr)_minmax(100px,0.8fr)_auto]"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-xs font-black text-[#294337] dark:text-slate-100">
                    MODULE {module.code}
                  </span>
                  {latest && (
                    <button
                      onClick={() => onViewAttempt(latest, 'quiz')}
                      className="rounded-md p-1 text-slate-600 transition hover:bg-white hover:text-[#0B5B46] dark:text-slate-300 dark:hover:bg-slate-700"
                      title={`Review Module ${module.code} quiz`}
                      aria-label={`Review Module ${module.code} quiz`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#D4AF37]/70"
                    role="progressbar"
                    aria-label={`Module ${module.code} quiz score`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={score}
                  >
                    <div className="h-full rounded-full bg-[#00765A] transition-all" style={{ width: `${score}%` }} />
                  </div>
                  <span className="w-9 text-right text-[10px] font-bold text-slate-700 dark:text-slate-200">
                    {latest ? `${score}%` : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onStartQuiz(module.id)}
                    className="flex-1 rounded-lg bg-[#D4AF37] px-3 py-2 text-[10px] font-extrabold text-[#253C2F] transition hover:bg-[#E5C158] sm:min-w-20"
                  >
                    Take Quiz
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}





export function FlashcardStudyView({
  flashcards,
  modules,
  initialCardId,
  knownFlashcardIds,
  starredFlashcardIds,
  onProgressChange,
  onToggleStar,
  onBack,
}) {
  const initialIndex = Math.max(0, flashcards.findIndex((card) => card.id === initialCardId));
  const [cardOrder, setCardOrder] = useState(() => flashcards.map((_, index) => index));
  const [position, setPosition] = useState(initialIndex);
  const [revealed, setRevealed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const knownIds = knownFlashcardIds.filter((id) => flashcards.some((card) => card.id === id));

  const cardIndex = cardOrder[position] ?? 0;
  const currentCard = flashcards[cardIndex];
  const moduleTitle = modules.find((module) => module.code === currentCard.mod)?.title || 'Review your learnings';
  const title = moduleTitle.split(':')[0];
  const hint = currentCard.back.length > 86 ? `${currentCard.back.slice(0, 86)}…` : currentCard.back;
  const isStarred = starredFlashcardIds.includes(currentCard.id);
  const progress = Math.round(((position + 1) / flashcards.length) * 100);

  const movePosition = (direction) => {
    setPosition((previous) => (previous + direction + flashcards.length) % flashcards.length);
    setRevealed(false);
    setHintVisible(false);
  };

  const markAndContinue = async (known) => {
    const nextKnownIds = (
      known
        ? knownIds.includes(currentCard.id) ? knownIds : [...knownIds, currentCard.id]
        : knownIds.filter((id) => id !== currentCard.id)
    );
    if (!(await onProgressChange(currentCard.topic, nextKnownIds))) return;
    movePosition(1);
  };

  const shuffleCards = () => {
    const shuffled = [...cardOrder];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    setCardOrder(shuffled);
    setPosition(0);
    setRevealed(false);
    setHintVisible(false);
  };

  const resetProgress = async () => {
    if (!(await onProgressChange(currentCard.topic, []))) return;
    setCardOrder(flashcards.map((_, index) => index));
    setPosition(0);
    setRevealed(false);
    setHintVisible(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00684F] px-4 py-2 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm transition hover:bg-[#00543F]"
        >
          <ChevronLeft className="h-4 w-4" />
          Return
        </button>
        <h2 className="flex items-center gap-2 text-xl font-black text-[#063F31] dark:text-emerald-300 sm:text-2xl">
          <LogicGateLogo className="h-6 w-6 shrink-0" color="#D4AF37" />
          {title}
        </h2>
      </div>

      <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_150px] md:gap-6">
        <section className="flex min-h-[280px] flex-col rounded-[1.5rem] bg-[#00684F] p-4 text-white shadow-lg sm:min-h-[320px] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => setHintVisible(!hintVisible)}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold text-emerald-50 transition hover:bg-white/10"
              aria-expanded={hintVisible}
            >
              <Lightbulb className="h-4 w-4" />
              {hintVisible ? 'Hide hint' : 'Get a hint'}
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={shuffleCards}
                className="rounded-full p-2 text-emerald-50 transition hover:bg-white/15"
                title="Shuffle flashcards"
                aria-label="Shuffle flashcards"
              >
                <Shuffle className="h-4 w-4" />
              </button>
              <button
                onClick={() => onToggleStar(currentCard.id, !isStarred)}
                className="rounded-full p-2 text-[#E5C158] transition hover:bg-white/15"
                title={isStarred ? 'Remove from starred cards' : 'Star this flashcard'}
                aria-label={isStarred ? 'Unstar flashcard' : 'Star flashcard'}
                aria-pressed={isStarred}
              >
                <Star className={`h-4 w-4 ${isStarred ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          <button
            onClick={() => setRevealed(!revealed)}
            className="flex flex-1 flex-col items-center justify-center rounded-xl px-4 py-5 text-center outline-none transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-[#E5C158]"
            aria-label={revealed ? 'Show flashcard term' : 'Reveal flashcard answer'}
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100">
              {revealed ? 'Answer' : `Module ${currentCard.mod} · Term`}
            </span>
            <span className="mt-3 max-w-xl text-lg font-extrabold leading-snug sm:text-2xl">
              {revealed ? currentCard.back : currentCard.front}
            </span>
            <span className="mt-4 text-[10px] text-emerald-100/75">
              {revealed ? 'Click to show the term' : 'Click to reveal the answer'}
            </span>
          </button>
          {hintVisible && (
            <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-[11px] leading-relaxed text-emerald-50">
              Hint: {hint}
            </div>
          )}
        </section>

        <aside className="flex flex-col items-center gap-3">
          <div className="mb-1 flex items-center justify-center gap-4 text-[9px] font-semibold">
            <span className="flex items-center gap-1 text-[#E85353]">
              <span className="h-2 w-2 rounded-full border border-current" />
              Don’t Know
            </span>
            <span className="flex items-center gap-1 text-[#009B62]">
              <span className="h-2 w-2 rounded-full border border-current" />
              Know
            </span>
          </div>
          <div className="flex w-full items-center justify-center gap-3">
            <button
              onClick={() => markAndContinue(false)}
              className="flex h-11 flex-1 items-center justify-center rounded-full bg-[#FF5B5B] text-white shadow-sm transition hover:bg-[#E94B4B]"
              aria-label="Don't know this flashcard"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              onClick={() => markAndContinue(true)}
              className="flex h-11 flex-1 items-center justify-center rounded-full bg-[#00B86B] text-white shadow-sm transition hover:bg-[#009E5B]"
              aria-label="I know this flashcard"
            >
              <CheckCircle2 className="h-5 w-5" />
            </button>
          </div>
          <button
            onClick={() => movePosition(-1)}
            className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-600 transition hover:text-[#00684F] dark:text-slate-300 dark:hover:text-emerald-300"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            onClick={resetProgress}
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-600 transition hover:text-[#00684F] dark:text-slate-300 dark:hover:text-emerald-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Progress
          </button>
        </aside>
      </div>

      {currentCard.topic === 'K-Maps' && <KMapGroupingGame />}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
          Card {position + 1} of {flashcards.length} · {knownIds.length} known
        </span>
        <div
          className="h-2 w-40 overflow-hidden rounded-full bg-[#D4AF37]/70"
          role="progressbar"
          aria-label="Flashcard session progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="h-full rounded-full bg-[#00765A] transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}





export function KMapGroupingGame() {
  const challenges = [
    {
      label: 'Group the side-by-side 1s in the A=0 row.',
      minterms: [1, 3],
      term: 'A′C',
      explanation: 'm1=001 and m3=011. A=0 and C=1 stay fixed; B changes, so remove B.',
      hint: 'Compare the binary labels of the two top-row 1s. Keep the bits that stay the same.',
    },
    {
      label: 'Now group the 1s at the two ends of the A=1 row.',
      minterms: [4, 6],
      term: 'AC′',
      explanation: 'm4=100 and m6=110. The first and last columns wrap together; A=1 and C=0 stay fixed while B changes.',
      hint: 'The left and right edges are neighbors in a K-Map, just like the top and bottom edges.',
    },
  ];
  const columns = ['00', '01', '11', '10'];
  const [round, setRound] = useState(0);
  const [selectedMinterms, setSelectedMinterms] = useState([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const challenge = challenges[round];
  const complete = round >= challenges.length;

  const toggleMinterm = (minterm) => {
    if (isCorrect) return;
    setHasChecked(false);
    setSelectedMinterms((selected) => (
      selected.includes(minterm)
        ? selected.filter((value) => value !== minterm)
        : [...selected, minterm]
    ));
  };

  const checkGroup = () => {
    const expected = [...challenge.minterms].sort((a, b) => a - b);
    const selected = [...selectedMinterms].sort((a, b) => a - b);
    setIsCorrect(expected.length === selected.length && expected.every((value, index) => value === selected[index]));
    setHasChecked(true);
  };

  const nextChallenge = () => {
    setRound((value) => value + 1);
    setSelectedMinterms([]);
    setIsCorrect(false);
    setHasChecked(false);
  };

  const resetGame = () => {
    setRound(0);
    setSelectedMinterms([]);
    setIsCorrect(false);
    setHasChecked(false);
  };

  return (
    <section className="rounded-2xl border border-[#BFC9C0] bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#00684F] dark:text-emerald-300">
            <LogicGateLogo className="h-4 w-4" color="#00684F" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">Guided K-Map Mini-Game</span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
            {complete ? 'Map simplified!' : `Challenge ${round + 1} of ${challenges.length}`}
          </h3>
        </div>
        {complete && (
          <button
            onClick={resetGame}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F0EC] px-3 py-1.5 text-[10px] font-bold text-[#00684F] dark:bg-emerald-950 dark:text-emerald-300"
          >
            <RotateCcw className="h-3 w-3" />
            Play again
          </button>
        )}
      </div>

      {complete ? (
        <div className="mt-4 rounded-xl bg-[#E6F0EC] p-4 text-center dark:bg-emerald-950/60">
          <p className="text-xs font-bold text-[#00684F] dark:text-emerald-300">You simplified the example function:</p>
          <p className="mt-1 text-2xl font-black text-[#063F31] dark:text-white">F = A′C + AC′</p>
          <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-300">
            B disappears from both groups because it changes within each pair. The two remaining terms are ORed together.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
            Simplify <strong>F(A,B,C) = Σm(1,3,4,6)</strong>. Gray-code columns are ordered 00, 01, 11, 10; select the two 1-cells in this round.
          </p>
          <p className="mt-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">{challenge.label}</p>
          <div className="mt-4 max-w-md">
            <div className="grid grid-cols-[48px_repeat(4,minmax(0,1fr))] gap-1.5 text-center">
              <span className="self-end pb-1 text-[9px] font-bold text-slate-500 dark:text-slate-400">A / BC</span>
              {columns.map((column) => (
                <span key={column} className="pb-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">{column}</span>
              ))}
              {[0, 1].map((row) => (
                <Fragment key={row}>
                  <span className="flex items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {row}
                  </span>
                  {columns.map((column) => {
                    const minterm = row * 4 + parseInt(column, 2);
                    const isOne = [1, 3, 4, 6].includes(minterm);
                    const isSelected = selectedMinterms.includes(minterm);
                    return (
                      <button
                        key={minterm}
                        type="button"
                        disabled={!isOne || isCorrect}
                        onClick={() => toggleMinterm(minterm)}
                        aria-pressed={isSelected}
                        aria-label={`Minterm ${minterm}: ${isOne ? '1' : '0'}${isOne ? ', select cell' : ''}`}
                        className={`flex h-12 flex-col items-center justify-center rounded-lg border text-xs font-extrabold transition ${
                          !isOne
                            ? 'cursor-default border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                            : isSelected
                              ? 'border-[#D4AF37] bg-[#F6E8AE] text-[#183D30] ring-2 ring-[#D4AF37]/50 dark:bg-amber-900 dark:text-amber-100'
                              : 'border-[#AFC2BC] bg-[#E6F0EC] text-[#00684F] hover:border-[#00684F] dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        <span>{isOne ? '1' : '0'}</span>
                        <span className="text-[8px] font-semibold opacity-75">m{minterm}</span>
                      </button>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {!isCorrect ? (
              <>
                <button
                  onClick={checkGroup}
                  disabled={selectedMinterms.length !== 2}
                  className="rounded-full bg-[#00684F] px-4 py-2 text-[10px] font-extrabold text-white transition hover:bg-[#00543F] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Check group
                </button>
                <button
                  onClick={() => {
                    setSelectedMinterms([]);
                    setHasChecked(false);
                  }}
                  disabled={!selectedMinterms.length}
                  className="rounded-full px-3 py-2 text-[10px] font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-45 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Clear
                </button>
                <span aria-live="polite" className="text-[10px] text-slate-500 dark:text-slate-400">
                  {hasChecked
                    ? `Not quite. ${challenge.hint}`
                    : selectedMinterms.length === 2 ? 'Ready to check.' : 'Select exactly two 1-cells.'}
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Correct! {challenge.explanation}
                  <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 font-mono text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
                    {challenge.term}
                  </span>
                </span>
                <button
                  onClick={nextChallenge}
                  className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-3 py-2 text-[10px] font-extrabold text-[#183D30] transition hover:bg-[#E5C158]"
                >
                  {round === challenges.length - 1 ? 'See result' : 'Next group'}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}





// ----------------------------------------------------------------------------
// QUIZ RUNNER VIEW (10 Items per topic, matches wireframe green question cards)
// ----------------------------------------------------------------------------
export function QuizRunnerView({ module, questions, onCancel, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const startedAt = useRef(0);
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onCancel}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#00684F] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#00543F]"
          >
            <ChevronLeft className="h-4 w-4" />
            Return
          </button>
          <h2 className="text-lg font-extrabold leading-tight text-[#073D2E] dark:text-emerald-300 sm:text-xl">
            Module {module.code} Assessment Quiz
          </h2>
        </div>
        <div
          className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-[5px] border-[#AFC2BC] bg-[#00684F] text-white shadow-sm"
          role="progressbar"
          aria-label="Quiz questions answered"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={answeredCount}
        >
          <span className="text-sm font-extrabold leading-none">{answeredCount}/{questions.length}</span>
          <span className="mt-1 text-[8px] font-semibold uppercase tracking-wide">answered</span>
        </div>
      </div>

      <div className="space-y-4 pb-20">
        {questions.map((q, questionIdx) => (
          <section
            key={q.id}
            className="rounded-[1.4rem] bg-[#00684F] p-4 text-white shadow-md sm:p-5"
            aria-labelledby={`quiz-question-${questionIdx}`}
          >
            <h3 id={`quiz-question-${questionIdx}`} className="text-sm font-extrabold leading-relaxed sm:text-base">
              {questionIdx + 1}. {q.question}
            </h3>

            {q.icDiagram && (
              <div className="mx-auto mt-4 max-w-md rounded-xl bg-white p-3">
                <IcPinDiagramSVG type={q.icDiagram} />
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              {q.options.map((option, optionIdx) => {
                const selected = answers[questionIdx] === optionIdx;
                const letter = ['A', 'B', 'C', 'D'][optionIdx];
                return (
                  <button
                    key={optionIdx}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${letter}. ${option}`}
                    onClick={() =>
                      setAnswers((previous) => ({ ...previous, [questionIdx]: optionIdx }))
                    }
                    className={`min-h-10 rounded-lg border-2 px-3 py-2 text-left text-[11px] font-bold leading-snug transition sm:text-xs ${
                      selected
                        ? 'border-[#B88E34] bg-[#D4AF57] text-[#173D30] shadow-sm'
                        : 'border-[#D4AF57] bg-[#F7F6EF] text-[#173D30] hover:bg-[#E9E4D2]'
                    }`}
                  >
                    <span className="mr-1">{letter})</span>
                    {option}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 -mt-16 flex justify-end bg-gradient-to-t from-[#F5F3EC] via-[#F5F3EC] to-transparent pb-2 pt-6 dark:from-[#0B1713] dark:via-[#0B1713]">
        <button
          onClick={() =>
            onSubmit(
              answers,
              Math.floor((Date.now() - (startedAt.current || Date.now())) / 1000)
            )
          }
          className="rounded-xl bg-[#00684F] px-6 py-3 text-xs font-extrabold text-white shadow-lg transition hover:bg-[#00543F]"
        >
          Submit Quiz
        </button>
      </div>
    </div>
  );
}





// ----------------------------------------------------------------------------
// TIMED 75-ITEM FINAL EXAM RUNNER (Live Countdown + Auto-Save + Auto-Submit)
// ----------------------------------------------------------------------------
export function ExamRunnerView({ questions, session, onSaveProgress, onSubmit, onExit }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(session.answers || {});
  const [timeLeft, setTimeLeft] = useState(session.timeLeft || 75 * 60);
  const [savedNotice, setSavedNotice] = useState('All answers auto-saved');

  const latestRef = useRef({ answers, timeLeft });

  useEffect(() => {
    latestRef.current = { answers, timeLeft };
  }, [answers, timeLeft]);

  // Countdown timer with automatic submission at 00:00
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onSubmit(latestRef.current.answers, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onSubmit]);

  const selectOption = async (optIdx) => {
    const next = { ...answers, [currentIdx]: optIdx };
    setAnswers(next);
    setSavedNotice('Saving...');
    const saved = await onSaveProgress(next, timeLeft);
    setSavedNotice(saved ? 'Auto-saved to session' : 'Save failed');
  };

  const q = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      {/* Top Exam Status Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-[#0B5B46] text-white text-xs font-extrabold">
            FINAL EXAM (75 ITEMS)
          </span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {savedNotice}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Answered: <span className="text-[#0B5B46] dark:text-emerald-400">{answeredCount}/75</span>
          </div>
          <div
            className={`px-4 py-1.5 rounded-xl font-mono text-sm font-extrabold flex items-center gap-2 ${
              timeLeft < 300
                ? 'bg-rose-100 text-rose-700 animate-pulse'
                : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTimer(timeLeft)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Card */}
        <div className="lg:col-span-8 rounded-3xl bg-[#0B5B46] text-white p-6 md:p-8 shadow-xl space-y-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#E5C158]">
            Question {currentIdx + 1} of 75
          </div>
          <div className="text-base md:text-lg font-bold leading-relaxed">{q.question}</div>

          {q.icDiagram && (
            <div className="bg-white rounded-2xl p-4 max-w-md mx-auto">
              <IcPinDiagramSVG type={q.icDiagram} />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {q.options.map((opt, idx) => {
              const selected = answers[currentIdx] === idx;
              const letter = ['A', 'B', 'C', 'D'][idx];
              return (
                <button
                  key={idx}
                  onClick={() => selectOption(idx)}
                  className={`p-4 rounded-2xl text-left text-xs sm:text-sm font-bold flex items-center gap-3 border-2 transition ${
                    selected
                      ? 'bg-[#CFA446] text-slate-950 border-white shadow-md'
                      : 'bg-white text-slate-800 border-transparent hover:bg-emerald-50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      selected ? 'bg-slate-950 text-white' : 'bg-[#0B5B46]/15 text-[#0B5B46]'
                    }`}
                  >
                    {letter}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-white/15">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              onClick={() => setCurrentIdx((i) => (i + 1) % 75)}
              className="px-5 py-2 rounded-xl bg-white text-[#0B5B46] text-xs font-extrabold hover:bg-emerald-50"
            >
              Next Item →
            </button>
          </div>
        </div>

        {/* 75-Item Navigator Palette */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              75-Item Question Navigator
            </h4>
            <div className="grid grid-cols-10 gap-1.5 max-h-64 overflow-y-auto pr-1">
              {questions.map((_, idx) => {
                const isAnswered = answers[idx] !== undefined;
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-7 rounded-lg text-[10px] font-bold transition ${
                      isCurrent
                        ? 'ring-2 ring-[#CFA446] bg-[#0B5B46] text-white'
                        : isAnswered
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <button
              onClick={() => onSubmit(answers, timeLeft)}
              className="w-full py-3 rounded-xl bg-[#CFA446] hover:bg-[#dfb554] text-slate-950 font-extrabold text-xs shadow-md transition"
            >
              Submit Final Exam ({answeredCount}/75)
            </button>
            <button
              onClick={onExit}
              className="w-full py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              Save & Exit (Timer Continues)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
