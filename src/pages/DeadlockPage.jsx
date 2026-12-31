import Matrix from '../components/Matrix.jsx';
import { amounts, PageTitle, processList, Result, Section } from '../components/ui.jsx';
import WaitForGraph from '../components/WaitForGraph.jsx';
import { detectDeadlock, waitForEdges } from '../lib/detection.js';

export default function DeadlockPage({ system, setSystem }) {
  // No "Run" button: React recalculates this whenever the numbers change.
  const { deadlocked, canFinish } = detectDeadlock(system);
  const edges = waitForEdges(system);

  return (
    <>
      <PageTitle title="Deadlock detection">
        Set what each process is waiting for right now. The answer updates as you type.
      </PageTitle>

      {deadlocked.length > 0 ? (
        <Result bad title={`Deadlock: ${processList(deadlocked)}`}>
          {canFinish.length > 0 ? `${processList(canFinish)} can still finish.` : 'No process can finish.'}
        </Result>
      ) : (
        <Result title="No deadlock" />
      )}

      <div className="flex flex-wrap gap-x-14">
        <Section>
          <Matrix
            names={system.names}
            groups={[
              { label: 'Waits for', rows: system.request, onChange: (request) => setSystem({ ...system, request }) },
              { label: 'Holds now', rows: system.alloc },
            ]}
          />
          <p className="mt-3">Free: {amounts(system.names, system.avail)}</p>
        </Section>

        <figure className="mb-10 w-full max-w-xs">
          <WaitForGraph count={system.alloc.length} edges={edges} deadlocked={deadlocked} />
          <figcaption className="mt-2 text-sm text-soft">
            {edges.length === 0
              ? 'Wait-for graph. Nobody is waiting on anybody.'
              : 'Wait-for graph. Each arrow points from a process to one it is waiting on.'}
          </figcaption>
        </figure>
      </div>
    </>
  );
}
