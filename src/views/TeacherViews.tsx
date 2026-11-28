import { useState } from 'react';
import { ChevronDown, ChevronUp, Edit3, Moon, Search, StickyNote, Sun, Trash2, X } from 'lucide-react';

// ----------------------------------------------------------------------------
// SCHEDULE & CALENDAR VIEW (Unified Announcements + Calendar Grid)
// ----------------------------------------------------------------------------
export function ScheduleCalendarView({ events, isTeacher, teacherName, onAddEvent, onDeleteEvent }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-01');
  const [description, setDescription] = useState('');

  // Generate November 2026 days (Starts on Sunday Nov 1, 2026)
  const daysInNov = Array.from({ length: 30 }, (_, i) => i + 1);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      title,
      date,
      time: '08:00',
      description: description || 'Posted by instructor.',
      isAnnouncement: true,
      createdBy: teacherName,
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Monthly Calendar Grid (Matches Wireframe Schedule View) */}
      <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#CFA446]">
              Academic Schedule
            </span>
            <h2 className="text-2xl font-extrabold text-[#0B5B46] dark:text-emerald-400">
              November 2026
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            Announcements sync automatically to calendar dates
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-extrabold text-slate-400 mb-2">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {daysInNov.map((day) => {
            const iso = `2026-11-${String(day).padStart(2, '0')}`;
            const dayEvents = events.filter((e) => e.date === iso);
            const isToday = day === 26;
            return (
              <div
                key={day}
                className={`min-h-[76px] p-2 rounded-2xl border text-left flex flex-col justify-between transition ${
                  isToday
                    ? 'border-[#0B5B46] bg-[#E6F0EC]/60 dark:bg-emerald-950/50'
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40'
                }`}
              >
                <span
                  className={`text-xs font-extrabold ${
                    isToday ? 'text-[#0B5B46] dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {day}
                </span>
                <div className="space-y-1 mt-1">
                  {dayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      title={ev.title}
                      className="px-1.5 py-0.5 rounded-md bg-[#0B5B46] text-white text-[9px] font-bold truncate"
                    >
                      {ev.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Announcements List + Teacher "Add Announcement" Form */}
      <div className="lg:col-span-4 space-y-6">
        {isTeacher && (
          <form
            onSubmit={handleCreate}
            className="rounded-3xl bg-[#0B5B46] text-white p-6 shadow-md space-y-3.5"
          >
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#E5C158]">
              Post Announcement & Calendar Event
            </h3>
            <div>
              <label className="block text-[11px] font-bold mb-1">Announcement Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. K-Map Review Session"
                className="w-full px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Calendar Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Details</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes visible on student dashboard..."
                className="w-full px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs font-medium"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#CFA446] hover:bg-[#dfb554] text-slate-950 font-extrabold text-xs shadow-sm transition"
            >
              + Publish Announcement
            </button>
          </form>
        )}

        <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5B46] dark:text-emerald-400">
            All Announcements ({events.length})
          </h3>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 rounded-2xl bg-[#F4F7F5] dark:bg-slate-900/80 border border-[#E2EAE6] dark:border-slate-800"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-[#CFA446]">{ev.date}</span>
                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {ev.title}
                    </h4>
                  </div>
                  {isTeacher && (
                    <button
                      onClick={() => onDeleteEvent(ev.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                      title="Delete Announcement"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {ev.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}



// ----------------------------------------------------------------------------
// TEACHER DASHBOARD VIEW ("Hello, John.")
// ----------------------------------------------------------------------------
export function TeacherDashboardView({ users, quizAttempts, examAttempts, events, onNavigate }) {
  const students = users.filter((u) => u.role === 'student');
  const activatedCount = students.filter((s) => s.isActivated).length;
  const avgQuizScore = quizAttempts.length
    ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percentage, 0) / quizAttempts.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-3xl bg-[#0B5B46] text-white p-6 shadow-md">
          <div className="text-xs uppercase font-bold text-emerald-200">Enrolled Students</div>
          <div className="text-3xl font-extrabold mt-2">{students.length}</div>
          <div className="text-xs text-emerald-100/80 mt-1">{activatedCount} accounts activated</div>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6">
          <div className="text-xs uppercase font-bold text-slate-400">Class Quiz Average</div>
          <div className="text-3xl font-extrabold text-[#0B5B46] dark:text-emerald-400 mt-2">
            {avgQuizScore}%
          </div>
          <div className="text-xs text-slate-500 mt-1">{quizAttempts.length} total submissions</div>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6">
          <div className="text-xs uppercase font-bold text-slate-400">Final Exam Submissions</div>
          <div className="text-3xl font-extrabold text-[#CFA446] mt-2">{examAttempts.length}</div>
          <div className="text-xs text-slate-500 mt-1">75-item timed assessment</div>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 flex flex-col justify-between">
          <div className="text-xs uppercase font-bold text-slate-400">Quick Actions</div>
          <div className="space-y-2 mt-2">
            <button
              onClick={() => onNavigate('students')}
              className="w-full py-2 px-3 rounded-xl bg-[#0B5B46] text-white text-xs font-bold hover:bg-[#084737] transition"
            >
              Manage Students & Retakes
            </button>
            <button
              onClick={() => onNavigate('schedule')}
              className="w-full py-2 px-3 rounded-xl bg-[#E6F0EC] dark:bg-slate-800 text-[#0B5B46] dark:text-emerald-300 text-xs font-bold transition"
            >
              + Post Announcement
            </button>
          </div>
        </div>
      </div>

      {/* Announcements & Quick Student Roster Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5B46] dark:text-emerald-400">
              Student Roster Overview
            </h3>
            <button
              onClick={() => onNavigate('students')}
              className="text-xs font-bold text-[#0B5B46] dark:text-emerald-400 hover:underline"
            >
              Open Full Manage Table →
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {students.map((st) => (
              <div key={st.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{st.fullName}</div>
                  <div className="text-slate-400 font-mono">{st.id}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                      st.isActivated
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}
                  >
                    {st.isActivated ? 'Activated' : 'Pending Sign Up'}
                  </span>
                  {st.retakeGrants > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      +{st.retakeGrants} Retake Granted
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5B46] dark:text-emerald-400 mb-3">
            Active Announcements
          </h3>
          <div className="space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="p-3 rounded-2xl bg-[#F4F7F5] dark:bg-slate-900/70">
                <div className="flex justify-between text-xs font-bold">
                  <span>{ev.title}</span>
                  <span className="text-[#0B5B46] dark:text-emerald-400">{ev.date}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{ev.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}



// ----------------------------------------------------------------------------
// TEACHER "YOUR STUDENTS" MANAGEMENT VIEW (Edit ID/Name, Reset Password, Allow Exam Retake)
// ----------------------------------------------------------------------------
export function ManageStudentsView({ users, quizAttempts, examAttempts, onUpdateStudent, onGrantRetake }) {
  const [search, setSearch] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [toast, setToast] = useState('');
  const [actionError, setActionError] = useState('');
  const [saving, setSaving] = useState(false);
  const [grantingRetake, setGrantingRetake] = useState(false);

  const students = users.filter(
    (u) =>
      u.role === 'student' &&
      (u.fullName.toLowerCase().includes(search.toLowerCase()) ||
        u.id.toLowerCase().includes(search.toLowerCase()))
  );

  const openManageModal = (st) => {
    setEditingStudent(st);
    setEditId(st.id);
    setEditName(st.fullName);
    setResetPass('');
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    const trimmedId = editId.trim();
    const trimmedName = editName.trim();
    const updates = resetPass.trim()
      ? {
          id: trimmedId,
          fullName: trimmedName,
          password: resetPass.trim(),
          isActivated: true,
        }
      : {
          id: trimmedId,
          fullName: trimmedName,
        };
    setSaving(true);
    setActionError('');
    try {
      await onUpdateStudent(editingStudent.id, updates);
      setToast(`Updated ${updates.fullName} (${updates.id})`);
      setEditingStudent(null);
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B5B46] dark:text-emerald-400">
            Your Students
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edit Student ID & Name, reset student passwords, or grant Final Exam retake permissions.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Student ID or Name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-700 text-xs"
          />
        </div>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs font-bold">
          ✓ {toast}
        </div>
      )}

      {/* Students Table matching wireframe layout */}
      <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B5B46] text-white uppercase tracking-wider">
              <tr>
                <th className="p-4">Student ID</th>
                <th className="p-4">Full Name</th>
                <th className="p-4">Account Status</th>
                <th className="p-4">Quizzes Done</th>
                <th className="p-4">Exam Status / Retakes</th>
                <th className="p-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((st) => {
                const qDone = new Set(
                  quizAttempts.filter((a) => a.userId === st.id).map((a) => a.moduleId)
                ).size;
                const exAttempts = examAttempts.filter((a) => a.userId === st.id);
                return (
                  <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="p-4 font-mono font-bold text-[#0B5B46] dark:text-emerald-400">
                      {st.id}
                    </td>
                    <td className="p-4 font-bold text-slate-900 dark:text-white">{st.fullName}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                          st.isActivated
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {st.isActivated ? 'Activated' : 'Unactivated'}
                      </span>
                    </td>
                    <td className="p-4 font-semibold">{qDone} / 3 Topics</td>
                    <td className="p-4">
                      <div className="flex flex-col gap-0.5">
                        <span>
                          {exAttempts.length > 0
                            ? `Taken (${exAttempts[0].percentage}% - ${exAttempts[0].gradeLabel})`
                            : 'Not yet taken'}
                        </span>
                        <span className="text-[10px] font-bold text-[#CFA446]">
                          Extra Retake Grants: {st.retakeGrants || 0}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => openManageModal(st)}
                        className="px-4 py-2 rounded-xl bg-[#0B5B46] hover:bg-[#084737] text-white font-bold text-xs inline-flex items-center gap-1.5 transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MANAGE STUDENT MODAL (Edit ID & Name, Reset Password, Grant Exam Retake) */}
      {editingStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#13231E] rounded-3xl max-w-md w-full p-7 border border-[#D8E2DD] dark:border-slate-700 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setEditingStudent(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#CFA446]">
                Student Account Control
              </span>
              <h3 className="text-xl font-extrabold text-[#0B5B46] dark:text-emerald-400">
                Manage {editingStudent.fullName}
              </h3>
            </div>

            {actionError && (
              <div role="alert" className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Edit Student ID
                </label>
                <input
                  type="text"
                  required
                  value={editId}
                  onChange={(e) => setEditId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Edit Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Reset Password (Leave blank to keep current)
                </label>
                <input
                  type="password"
                  minLength={resetPass ? 12 : undefined}
                  value={resetPass}
                  onChange={(e) => setResetPass(e.target.value)}
                  placeholder="At least 12 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between">
                <div>
                  <div className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                    Final Exam Retake Permission
                  </div>
                  <div className="text-[11px] text-amber-700 dark:text-amber-400">
                    Current extra grants: {editingStudent.retakeGrants || 0}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={grantingRetake}
                  onClick={async () => {
                    setGrantingRetake(true);
                    setActionError('');
                    try {
                      const result = await onGrantRetake(editingStudent.id);
                      setEditingStudent((previous) => ({
                        ...previous,
                        retakeGrants: result.retakeGrants,
                      }));
                      setToast(`Granted +1 Exam Retake to ${editingStudent.fullName}`);
                    } catch (error) {
                      setActionError(error.message);
                    } finally {
                      setGrantingRetake(false);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#CFA446] hover:bg-[#dfb554] disabled:opacity-60 text-slate-950 font-extrabold text-xs"
                >
                  {grantingRetake ? 'Saving…' : '+ Allow Retake'}
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-[#0B5B46] hover:bg-[#084737] disabled:opacity-60 text-white font-bold text-xs shadow-md transition"
              >
                {saving ? 'Saving…' : 'Save Student Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



// ----------------------------------------------------------------------------
// SETTINGS VIEW (Follows Exact Emerald/Off-White Card Format + Light/Dark Theme Only)
// ----------------------------------------------------------------------------
export function SettingsView({ user, darkMode, setDarkMode, onChangePassword }) {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    if (newPass.length < 12) {
      setPasswordError('Password must be at least 12 characters long.');
      return;
    }
    setSavingPassword(true);
    setPasswordError('');
    const result = await onChangePassword(currentPass, newPass);
    setSavingPassword(false);
    if (!result.ok) {
      setPasswordError(result.error);
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setSavedMsg('Password updated successfully!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B5B46] dark:text-emerald-400">Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Customize your interface appearance and account security.
        </p>
      </div>

      {/* Theme Selector Card (Strictly Light & Dark Mode per user spec) */}
      <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5B46] dark:text-emerald-400">
          Appearance Theme
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setDarkMode(false)}
            className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
              !darkMode
                ? 'border-[#0B5B46] bg-[#E6F0EC]/70 text-[#0B5B46]'
                : 'border-slate-700 bg-slate-900/50 text-slate-300'
            }`}
          >
            <Sun className="w-5 h-5 text-[#CFA446]" />
            <div>
              <div className="text-sm font-extrabold">Light Mode</div>
              <div className="text-[11px] opacity-75">Emerald & Off-White</div>
            </div>
          </button>

          <button
            onClick={() => setDarkMode(true)}
            className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
              darkMode
                ? 'border-emerald-400 bg-emerald-950/60 text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            <Moon className="w-5 h-5 text-amber-300" />
            <div>
              <div className="text-sm font-extrabold">Dark Mode</div>
              <div className="text-[11px] opacity-75">Deep Forest Slate</div>
            </div>
          </button>
        </div>
      </div>

      {/* Account Info & Password Card */}
      <div className="rounded-3xl bg-white dark:bg-[#13231E] border border-[#D8E2DD] dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5B46] dark:text-emerald-400">
          Account Credentials
        </h3>
        <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl">
          <div>
            <span className="text-slate-400 block">Registered Name</span>
            <span className="font-bold text-slate-900 dark:text-white">{user.fullName}</span>
          </div>
          <div>
            <span className="text-slate-400 block">School ID</span>
            <span className="font-mono font-bold text-[#0B5B46] dark:text-emerald-400">{user.id}</span>
          </div>
        </div>

        {savedMsg && (
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
            ✓ {savedMsg}
          </div>
        )}
        {passwordError && (
          <div role="alert" className="p-3 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold">
            {passwordError}
          </div>
        )}

        <form onSubmit={handlePassSubmit} className="space-y-3">
          <input
            type="password"
            required
            value={currentPass}
            onChange={(e) => setCurrentPass(e.target.value)}
            placeholder="Current password"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
          />
          <input
            type="password"
            required
            minLength={12}
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="New password (at least 12 characters)"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
          />
          <button
            type="submit"
            disabled={savingPassword}
            className="px-6 py-2.5 rounded-xl bg-[#0B5B46] hover:bg-[#084737] disabled:opacity-60 text-white text-xs font-bold transition"
          >
            {savingPassword ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}



// ----------------------------------------------------------------------------
// GLOBAL FLOATING MEMO OVERLAY (Stays accessible throughout lessons!)
// ----------------------------------------------------------------------------
export function FloatingMemoWidget({ memos, currentLessonTag, onClose, onAddMemo, onDeleteMemo }) {
  const [noteText, setNoteText] = useState('');
  const [minimized, setMinimized] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddMemo(noteText.trim(), currentLessonTag);
    setNoteText('');
  };

  return (
    <div className="fixed bottom-5 right-5 w-80 sm:w-96 rounded-3xl bg-white dark:bg-[#152822] border-2 border-[#CFA446] shadow-2xl z-50 overflow-hidden">
      {/* Header Bar */}
      <div className="bg-[#0B5B46] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-[#E5C158]" />
          <span className="text-xs font-extrabold tracking-wider uppercase">
            Floating Study Memo
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMinimized(!minimized)}
            className="p-1 rounded-lg hover:bg-white/15"
            title={minimized ? 'Expand' : 'Minimize'}
          >
            {minimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15"
            title="Close Memo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-4 space-y-3">
          <form onSubmit={handleSave} className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>Tag: {currentLessonTag}</span>
              <span>Auto-tagged to current view</span>
            </div>
            <textarea
              rows={2}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Jot down logic gate formulas, pin numbers, or K-map notes..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-amber-50/50 dark:bg-slate-900 text-xs focus:outline-none focus:border-[#0B5B46]"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#CFA446] hover:bg-[#dfb554] text-slate-950 font-extrabold text-xs transition"
            >
              + Save Sticky Note
            </button>
          </form>

          <div className="max-h-48 overflow-y-auto space-y-2 pt-1">
            {memos.map((m) => (
              <div
                key={m.id}
                className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 text-xs relative group"
              >
                <div className="flex items-center justify-between text-[10px] font-bold text-amber-800 dark:text-amber-300 mb-0.5">
                  <span>{m.lessonTag}</span>
                  <button
                    onClick={() => onDeleteMemo(m.id)}
                    className="text-slate-400 hover:text-rose-500"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-snug">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
