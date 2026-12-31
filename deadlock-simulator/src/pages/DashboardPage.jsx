import { checkSafety, computeNeed } from '../../shared/bankers.js';
import { amounts, PageTitle, processList, Result, Section } from '../components/ui.jsx';
import { detectDeadlock } from '../lib/detection.js';

const sum = (list) => list.reduce((total, value) => total + value, 0);

export default function DashboardPage({ system }) {
  const { safe, sequence } = checkSafety(system);
  const { deadlocked } = detectDeadlock(system);
  const need = computeNeed(system);

  const held = sum(system.alloc.flat());
  const total = held + sum(system.avail);

  let title = 'Safe';
  if (!safe) title = 'Unsafe, but nobody is stuck yet';
  if (deadlocked.length > 0) title = `Deadlock: ${processList(deadlocked)}`;

  return (
    <>
      <PageTitle title="Dashboard" />

      <Result bad={!safe || deadlocked.length > 0} title={title}>
        {held} of {total} units are in use.
      </Result>

      <Section title="Who has each unit">
        {system.names.map((name, r) => (
          <UnitRow key={r} name={name} held={system.alloc.map((row) => row[r])} free={system.avail[r]} />
        ))}
      </Section>

      <Section title="Processes">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead>
              <tr className="border-b border-ink">
                {['', 'Holds', 'Could still need', 'Waits for', 'Safe order'].map((heading) => (
                  <th key={heading} scope="col" className="pr-6 pb-1 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {system.alloc.map((row, p) => (
                <tr key={p} className="border-b border-line">
                  <th scope="row" className={`py-2 pr-6 font-bold ${deadlocked.includes(p) ? 'text-stuck' : ''}`}>
                    P{p}
                  </th>
                  <td className="pr-6">{amounts(system.names, row)}</td>
                  <td className="pr-6">{amounts(system.names, need[p])}</td>
                  <td className="pr-6">{amounts(system.names, system.request[p])}</td>
                  <td>{safe ? sequence.indexOf(p) + 1 : 'none'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}

// One box per unit, with the name of the process holding it. Empty = free.
function UnitRow({ name, held, free }) {
  const total = sum(held) + free;
  const holders = held.flatMap((count, p) => Array(count).fill(`P${p}`));

  return (
    <div className="mb-2 flex gap-4">
      <span className="w-20 shrink-0 truncate pt-1 font-medium">{name}</span>
      {total > 60 ? (
        <span className="pt-1">
          {total - free} of {total} in use
        </span>
      ) : (
        <span className="flex flex-wrap gap-1" aria-label={`${total - free} of ${total} in use`}>
          {holders.map((holder, i) => (
            <span key={i} className="grid size-8 place-items-center bg-ink text-sm text-page">
              {holder}
            </span>
          ))}
          {Array.from({ length: free }, (_, i) => (
            <span key={i} className="size-8 border border-ink" />
          ))}
        </span>
      )}
    </div>
  );
}
