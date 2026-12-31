import { useEffect, useState } from 'react';
import DiningTable from '../components/DiningTable.jsx';
import { Button, inputClass, PageTitle } from '../components/ui.jsx';
import { createTable, STRATEGIES, tick } from '../lib/dining.js';

const TICK_MS = 100;

export default function DiningPage() {
  const [count, setCount] = useState(5);
  const [strategy, setStrategy] = useState('naive');
  const [table, setTable] = useState(() => createTable(5));
  const [running, setRunning] = useState(false);
  const ticking = running && !table.deadlocked;

  // Start a timer while running. React calls the returned function to clear
  // it when we pause, change strategy or leave the page.
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setTable((current) => tick(current, strategy)), TICK_MS);
    return () => clearInterval(timer);
  }, [ticking, strategy]);

  function restart(nextCount = count) {
    setTable(createTable(nextCount));
    setRunning(false);
  }

  return (
    <>
      <PageTitle title="Dining Philosophers">
        Everyone needs two forks to eat, and each fork is shared with a neighbour. Forks are picked up one at a time.
      </PageTitle>

      <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-3">
          <label>
            Strategy
            <select
              value={strategy}
              onChange={(event) => {
                setStrategy(event.target.value);
                restart();
              }}
              className={`${inputClass} ml-2`}
            >
              {Object.entries(STRATEGIES).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Philosophers
            <select
              value={count}
              onChange={(event) => {
                setCount(Number(event.target.value));
                restart(Number(event.target.value));
              }}
              className={`${inputClass} ml-2`}
            >
              {[3, 4, 5, 6, 7].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <Button primary disabled={table.deadlocked} onClick={() => setRunning(!running)}>
              {ticking ? 'Pause' : 'Start'}
            </Button>
            <Button onClick={() => restart()}>Reset</Button>
          </div>
      </div>
      <p className="mb-8 max-w-xl">{STRATEGIES[strategy].note}</p>

      <div className="flex flex-wrap gap-x-14 gap-y-8">
        <figure className="w-full max-w-md">
          <DiningTable table={table} />
          <figcaption className="mt-3 text-sm text-soft">
            Yellow is eating. A dashed ring is hungry. The small number is how many meals each has had.
          </figcaption>
        </figure>

        <div className="min-w-64 flex-1">
          <p className={`mb-2 text-lg font-bold ${table.deadlocked ? 'text-stuck' : ''}`}>
            {table.deadlocked ? `Deadlock at step ${table.step}` : `Step ${table.step}`}
          </p>
          <ul className="h-80 overflow-y-auto border-t border-ink pt-2 tabular-nums">
            {table.log.map((entry, i) => (
              <li key={table.log.length - i} className="flex py-0.5">
                <span className="mr-3 w-9 shrink-0 text-right text-soft">{entry.step}</span>
                {entry.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
