import { CheckCircle2, ChevronLeft, Eye, RotateCcw, XCircle } from 'lucide-react';
import { IcPinDiagramSVG } from '../components/LogicGateGraphics';
import { formatDuration } from '../utils/time';

// ----------------------------------------------------------------------------
// RESULTS VIEW (Matches Wireframe Assessment Results Gauge + Exact Feedback Rules)
// ----------------------------------------------------------------------------
export function ResultsView({ result, onReview, onBackToAssessments, onRetakeQuiz }) {
  const { type, attempt, moduleTitle } = result;
  const pct = attempt.percentage;
  const questionsToShow = type === 'quiz' ? result.questions : result.questions.slice(0, 15);
  const timeUsed = Number.isFinite(attempt.timeUsedSeconds)
    ? formatDuration(attempt.timeUsedSeconds)
    : '—';

  // Exact feedback rules locked in with user:
  // Quiz: < 75% => "So close! You'll bounce back next time." | >= 75% => Success message
  // Exam: <50% Repeat, 50-74% Good, 75-89% Passed, 90-99% Brilliant, 100% Perfect
  const headline =
    type === 'quiz'
      ? pct < 75
        ? "So close! You'll bounce back next time."
        : 'Great job! You passed this topic quiz.'
      : `Exam Rating: ${attempt.gradeLabel}`;

  const subtext =
    type === 'quiz'
      ? pct < 75
        ? 'You need at least 75% to pass this topic, though this attempt counts toward unlocking the Final Exam. Feel free to retake anytime!'
        : 'Awesome mastery! Your topic score has been recorded.'
      : attempt.gradeLabel === 'Repeat'
      ? 'Score is below 50%. Request an exam retake from your instructor to try again.'
      : `You scored ${attempt.score} out of ${attempt.total} items on the comprehensive examination.`;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={onBackToAssessments}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#00684F] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#00543F]"
        >
          <ChevronLeft className="h-4 w-4" />
          Return
        </button>
        <h2 className="flex-1 text-center text-xl font-extrabold text-[#D4AF57] sm:text-2xl">
          Assessment Results !!
        </h2>
        <span className="hidden max-w-[10rem] truncate text-right text-[10px] font-semibold text-slate-500 dark:text-slate-400 sm:block">
          {moduleTitle}
        </span>
      </div>

      <section className="rounded-[1.5rem] bg-[#00684F] px-5 pb-5 pt-1 text-center text-white shadow-xl sm:px-8">
        <div className="relative mx-auto -mt-1 h-28 w-52">
          <svg viewBox="0 0 200 112" className="h-full w-full" role="img" aria-label={`${pct}% score`}>
            <path
              d="M 15 100 A 85 85 0 0 1 185 100"
              pathLength="100"
              fill="none"
              stroke="#13A77B"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M 15 100 A 85 85 0 0 1 185 100"
              pathLength="100"
              fill="none"
              stroke="#D4AF57"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${pct} 100`}
            />
          </svg>
          <div className="absolute inset-x-0 bottom-0 text-3xl font-extrabold leading-none">
            {pct}%
          </div>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 text-[11px] font-bold text-emerald-50">
          <span>Correct: {attempt.score}</span>
          <span>Incorrect: {attempt.total - attempt.score}</span>
          <span>Your Time: {timeUsed}</span>
        </div>

        <h3 className="mt-3 text-lg font-extrabold sm:text-xl">{headline}</h3>
        <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-emerald-100/90">
          {subtext}
        </p>
        <p className="mt-2 text-[10px] font-semibold text-emerald-100/80">
          Score: {attempt.score} / {attempt.total} · {moduleTitle}
        </p>
      </section>

      <section className="space-y-3" aria-label="Question results">
        {questionsToShow.map((question, idx) => {
          const userPick = attempt.answers[idx];
          const isCorrect = userPick === question.correctIndex;
          return (
            <article key={question.id || idx} className="rounded-2xl bg-[#00684F] p-4 text-white shadow-md sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-xs font-extrabold leading-relaxed sm:text-sm">
                  {idx + 1}. {question.question}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-extrabold ${
                    isCorrect
                      ? 'bg-emerald-300/20 text-emerald-100'
                      : userPick === undefined
                      ? 'bg-white/15 text-emerald-50'
                      : 'bg-rose-400/25 text-rose-100'
                  }`}
                >
                  {isCorrect ? 'Correct' : userPick === undefined ? 'Not answered' : 'Incorrect'}
                </span>
              </div>

              {question.icDiagram && (
                <div className="mx-auto mt-3 max-w-md rounded-xl bg-white p-3">
                  <IcPinDiagramSVG type={question.icDiagram} />
                </div>
              )}

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {question.options.map((option, optionIdx) => {
                  const isRightAnswer = optionIdx === question.correctIndex;
                  const isWrongPick = optionIdx === userPick && !isRightAnswer;
                  return (
                    <div
                      key={optionIdx}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[10px] font-bold leading-snug sm:text-xs ${
                        isRightAnswer
                          ? 'bg-[#D4AF57] text-[#173D30]'
                          : isWrongPick
                          ? 'bg-rose-300 text-rose-950'
                          : 'bg-[#F7F6EF] text-[#173D30]'
                      }`}
                    >
                      <span>{['A', 'B', 'C', 'D'][optionIdx]}) {option}</span>
                      {isRightAnswer && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                      {isWrongPick && <XCircle className="h-4 w-4 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      <div className="flex flex-wrap items-center justify-center gap-3 pb-3">
        <button
          onClick={onReview}
          className="flex items-center gap-2 rounded-xl bg-[#00684F] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#00543F]"
        >
          <Eye className="w-4 h-4" />
          Review Answers
        </button>
        {type === 'quiz' && (
          <button
            onClick={onRetakeQuiz}
            className="flex items-center gap-2 rounded-xl bg-[#D4AF57]/25 px-5 py-3 text-xs font-bold text-amber-950 transition hover:bg-[#D4AF57]/40 dark:text-amber-200"
          >
            <RotateCcw className="w-4 h-4" />
            Retake Quiz
          </button>
        )}
        <button
          onClick={onBackToAssessments}
          className="rounded-xl bg-slate-100 px-5 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
        >
          Back to Assessments
        </button>
      </div>
    </div>
  );
}



// ----------------------------------------------------------------------------
// ANSWER REVIEW VIEW (Matches Wireframe Green/Red Option Cards)
// ----------------------------------------------------------------------------
export function AnswerReviewView({ result, onBackToResults, onBackToAssessments }) {
  const { questions, attempt, moduleTitle } = result;
  // Show first 15 items if 75-item exam for smooth scrolling, with full breakdown
  const displayQuestions = questions.slice(0, 15);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B5B46] dark:text-emerald-400">
            Assessment Answer Review
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{moduleTitle}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToResults}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            ← Back to Summary
          </button>
          <button
            onClick={onBackToAssessments}
            className="px-4 py-2 rounded-xl bg-[#0B5B46] text-white text-xs font-bold"
          >
            Done
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {displayQuestions.map((q, idx) => {
          const userPick = attempt.answers[idx];
          const isCorrect = userPick === q.correctIndex;
          return (
            <div
              key={q.id}
              className="rounded-3xl bg-[#0B5B46] text-white p-6 shadow-md space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-bold">
                  {idx + 1}. {q.question}
                </div>
                {isCorrect ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-[11px] font-bold shrink-0">
                    Correct
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/30 text-rose-200 text-[11px] font-bold shrink-0">
                    Incorrect
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isRightAns = optIdx === q.correctIndex;
                  const isUserWrong = optIdx === userPick && !isRightAns;
                  return (
                    <div
                      key={optIdx}
                      className={`p-3 rounded-xl text-xs font-bold flex items-center justify-between ${
                        isRightAns
                          ? 'bg-emerald-500 text-white'
                          : isUserWrong
                          ? 'bg-rose-500 text-white'
                          : 'bg-white text-slate-800'
                      }`}
                    >
                      <span>{opt}</span>
                      {isRightAns && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {isUserWrong && <XCircle className="w-4 h-4 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-emerald-100/90 bg-white/10 p-3 rounded-xl">
                <strong>Explanation:</strong> {q.explanation}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
