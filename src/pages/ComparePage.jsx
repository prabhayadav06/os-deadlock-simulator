import { checkSafety } from '../../shared/bankers.js';
import { PageTitle, processList, processOrder } from '../components/ui.jsx';
import { detectDeadlock } from '../lib/detection.js';

const ROWS = [
  ['Question', 'Could everyone finish if they asked for their maximum?', 'Is anyone stuck right now?'],
  ['Goal', 'Avoid deadlock before it happens', 'Find deadlock after it happens'],
  ['Looks at', 'Allocation, maximum, available', 'Allocation, current requests, available'],
  ['Runs', 'Before granting each request', 'Every so often, or when things seem stuck'],
  ['Time', 'O(n² × m)', 'O(n² × m)'],
  ['Good', 'Deadlock never happens', 'Nobody has to declare a maximum, and no request is refused'],
  ['Bad', 'Maximums must be known, and it may refuse requests that would have been fine', 'Something must be ended or rolled back afterwards'],
];

export default function ComparePage({ system }) {
  const { safe, sequence } = checkSafety(system);
  const { deadlocked } = detectDeadlock(system);

  const thisSystem = [
    'Your system',
    safe ? `Safe: ${processOrder(sequence)}` : 'Unsafe: no safe order',
    deadlocked.length > 0 ? `Deadlock: ${processList(deadlocked)}` : 'No deadlock',
  ];

  return (
    <>
      <PageTitle title="Compare" />

      <div className="overflow-x-auto">
        <table className="w-full min-w-xl text-left">
          <thead>
            <tr>
              <td />
              <th scope="col" className="pr-6 pb-3 text-lg font-bold">Banker's Algorithm</th>
              <th scope="col" className="pb-3 text-lg font-bold">Deadlock detection</th>
            </tr>
          </thead>
          <tbody>
            {[thisSystem, ...ROWS].map(([heading, bankers, detection], i) => (
              <tr key={heading} className={`border-t align-top ${i === 0 ? 'border-ink font-bold' : 'border-line'}`}>
                <th scope="row" className="py-3 pr-6 font-normal whitespace-nowrap text-soft">{heading}</th>
                <td className="w-1/2 py-3 pr-6">{bankers}</td>
                <td className="w-1/2 py-3">{detection}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
