import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { validateSystem } from '../shared/validate.js';
import { inputClass, Result } from './components/ui.jsx';
import { SCENARIOS } from './lib/scenarios.js';
import ComparePage from './pages/ComparePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import DeadlockPage from './pages/DeadlockPage.jsx';
import DiningPage from './pages/DiningPage.jsx';
import GraphPage from './pages/GraphPage.jsx';
import RecoveryPage from './pages/RecoveryPage.jsx';
import RequestPage from './pages/RequestPage.jsx';
import RunsPage from './pages/RunsPage.jsx';
import SafetyPage from './pages/SafetyPage.jsx';
import SetupPage from './pages/SetupPage.jsx';
import SpeedPage from './pages/SpeedPage.jsx';

// usesSystem: the page needs a valid setup before it can show anything.
const GROUPS = [
  {
    title: 'Your system',
    pages: [
      { key: 'setup', label: 'Setup', Page: SetupPage },
      { key: 'dashboard', label: 'Dashboard', Page: DashboardPage, usesSystem: true },
      { key: 'graph', label: 'Resource graph', Page: GraphPage, usesSystem: true },
      { key: 'runs', label: 'Saved runs', Page: RunsPage },
    ],
  },
  {
    title: 'Avoid deadlock',
    pages: [
      { key: 'safety', label: "Banker's Algorithm", Page: SafetyPage, usesSystem: true },
      { key: 'request', label: 'Resource request', Page: RequestPage, usesSystem: true },
      { key: 'speed', label: 'Speed test', Page: SpeedPage },
    ],
  },
  {
    title: 'Find and fix it',
    pages: [
      { key: 'deadlock', label: 'Deadlock detection', Page: DeadlockPage, usesSystem: true },
      { key: 'recovery', label: 'Deadlock recovery', Page: RecoveryPage, usesSystem: true },
      { key: 'compare', label: 'Compare', Page: ComparePage, usesSystem: true },
    ],
  },
  {
    title: 'Classic problem',
    pages: [{ key: 'dining', label: 'Dining Philosophers', Page: DiningPage }],
  },
];
const PAGES = GROUPS.flatMap((group) => group.pages);

export default function App() {
  // The system lives here, at the top, because several pages share it.
  const [system, setSystem] = useState(SCENARIOS[0].system);
  const [pageKey, setPageKey] = useState('setup');

  const { Page, usesSystem } = PAGES.find((page) => page.key === pageKey);
  const errors = validateSystem(system);

  function openSystem(nextSystem) {
    setSystem(nextSystem);
    setPageKey('setup');
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="p-5 md:flex md:gap-14 md:p-10">
        <header className="mb-8 md:w-44 md:shrink-0">
          <p className="mb-4 text-xl leading-tight font-bold md:mb-8">Deadlock Simulator</p>

          {/* A dropdown on phones, a list on wider screens. */}
          <select
            aria-label="Page"
            value={pageKey}
            onChange={(event) => setPageKey(event.target.value)}
            className={`${inputClass} w-full md:hidden`}
          >
            {GROUPS.map(({ title, pages }) => (
              <optgroup key={title} label={title}>
                {pages.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <nav className="hidden md:block">
            {GROUPS.map(({ title, pages }) => (
              <div key={title} className="mb-6">
                <p className="mb-1 text-sm text-soft">{title}</p>
                {pages.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setPageKey(key)}
                    aria-current={key === pageKey ? 'page' : undefined}
                    className={`-ml-1.5 block cursor-pointer px-1.5 py-0.5 text-left ${
                      key === pageKey ? 'bg-mark font-medium' : 'hover:underline'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </header>

        <main className="max-w-4xl min-w-0 flex-1">
          {usesSystem && errors.length > 0 ? (
            <Result bad title="Fix the setup first">
              {errors[0]}
            </Result>
          ) : (
            <Page system={system} setSystem={setSystem} openSystem={openSystem} />
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
