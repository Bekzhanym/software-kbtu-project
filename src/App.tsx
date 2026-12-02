import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ListChecks, RotateCcw, XCircle } from 'lucide-react';
import type { Event, Registration, RegistrationInput } from './types';
import { registerStudent, eventStatus } from './registration';
import { loadEvents, loadRegistrations, saveEvents, saveRegistrations, resetData } from './storage';

type Message =
  | { kind: 'success'; text: string }
  | { kind: 'error'; text: string }
  | null;

function App() {
  const [events, setEvents] = useState<Event[]>(() => loadEvents());
  const [registrations, setRegistrations] = useState<Registration[]>(() => loadRegistrations());

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [eventId, setEventId] = useState('');
  const [message, setMessage] = useState<Message>(null);

  const statuses = useMemo(
    () => events.map((e) => ({ event: e, ...eventStatus(e, registrations) })),
    [events, registrations]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input: RegistrationInput = { fullName, email, eventId };
    const result = registerStudent(input, events, registrations);
    if (!result.ok) {
      setMessage({ kind: 'error', text: result.reason });
      return;
    }
    const updated = [...registrations, result.registration];
    setRegistrations(updated);
    saveRegistrations(updated);
    setMessage({
      kind: 'success',
      text: `Registered successfully. ID: ${result.registration.id} — ${result.remainingSeats} seat(s) remaining.`,
    });
    setFullName('');
    setEmail('');
    setEventId('');
  }

  function handleReset() {
    const { events: e, registrations: r } = resetData();
    setEvents(e);
    setRegistrations(r);
    setMessage(null);
    setFullName('');
    setEmail('');
    setEventId('');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <CalendarDays className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Student Event Organizer
              </h1>
              <p className="text-sm text-slate-500">
                Register for upcoming campus events.
              </p>
            </div>
          </div>
        </header>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-5 text-lg font-semibold">Register for an event</h2>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe-Smith"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                autoComplete="name"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@university.edu"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="event" className="mb-1.5 block text-sm font-medium text-slate-700">
                Event
              </label>
              <select
                id="event"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              >
                <option value="">Select an event…</option>
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300 sm:w-auto"
            >
              Register
            </button>
          </form>

          {message && (
            <div
              className={`mt-5 flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm ${
                message.kind === 'success'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-red-50 text-red-800'
              }`}
            >
              {message.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
              )}
              <span>{message.text}</span>
            </div>
          )}
        </section>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-slate-500" />
            <h2 className="text-lg font-semibold">Event capacity</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {statuses.map(({ event: e, registered, remaining, closed, full }) => (
              <li key={e.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{e.name}</p>
                    <p className="text-xs text-slate-500">
                      Deadline {e.deadline}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {registered}/{e.capacity}
                    </span>
                    {closed && (
                      <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600">
                        Closed
                      </span>
                    )}
                    {!closed && full && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                        Full
                      </span>
                    )}
                    {!closed && !full && (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
                        {remaining} left
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset data
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
