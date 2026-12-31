import { motion } from 'motion/react';
import { useState } from 'react';
import { amounts, PageTitle, processList, Result, Section } from '../components/ui.jsx';
import { detectDeadlock } from '../lib/detection.js';
import { RECOVERY, recover } from '../lib/recovery.js';

export default function RecoveryPage({ system }) {
  const [strategy, setStrategy] = useState('fewest');
  const { deadlocked } = detectDeadlock(system);
  const steps = recover(system, strategy);
  const action = strategy === 'preempt' ? 'Take everything back from' : 'End';

  return (
    <>
      <PageTitle title="Deadlock recovery">
        Once processes are deadlocked, the only way out is for one of them to give something up.
      </PageTitle>

      {deadlocked.length === 0 ? (
        <Result title="No deadlock to recover from">
          Load “Circular deadlock” or “Partial deadlock” on the Setup page to try this.
        </Result>
      ) : (
        <>
          <Result bad title={`Deadlock: ${processList(deadlocked)}`}>
            Free: {amounts(system.names, system.avail)}
          </Result>

          <fieldset className="mb-10">
            <legend className="mb-2 text-lg font-bold">How to break it</legend>
            {Object.entries(RECOVERY).map(([key, { label, note }]) => (
              <label key={key} className="mb-2 flex cursor-pointer gap-3">
                <input
                  type="radio"
                  name="strategy"
                  value={key}
                  checked={key === strategy}
                  onChange={() => setStrategy(key)}
                  className="mt-1 size-4 shrink-0 accent-ink"
                />
                <span>
                  <span className={`font-medium ${key === strategy ? 'bg-mark' : ''}`}>{label}</span>
                  <span className="block text-soft">{note}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <Section title="What happens">
            <ol>
              {steps.map((step, i) => (
                <motion.li
                  key={`${strategy}-${i}`} // a new key makes the steps animate again
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 }}
                  className="border-t border-line py-3"
                >
                  <strong>
                    {action} {processList(step.victims)}.
                  </strong>{' '}
                  Free now: {amounts(system.names, step.avail)}.{' '}
                  {step.stillDeadlocked.length > 0
                    ? `Still deadlocked: ${processList(step.stillDeadlocked)}.`
                    : 'The deadlock is gone.'}
                </motion.li>
              ))}
            </ol>
          </Section>
        </>
      )}
    </>
  );
}
