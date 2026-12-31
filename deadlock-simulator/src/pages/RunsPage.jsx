import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Button, PageTitle, Result } from '../components/ui.jsx';
import { deleteRun, listRuns } from '../lib/api.js';

export default function RunsPage({ openSystem }) {
  const [runs, setRuns] = useState(null); // null = still loading
  const [error, setError] = useState(null);

  // The empty list at the end means: do this once, when the page opens.
  useEffect(() => {
    listRuns()
      .then(setRuns)
      .catch((problem) => setError(problem.message));
  }, []);

  async function handleDelete(id) {
    try {
      await deleteRun(id);
      setRuns((current) => current.filter((run) => run.id !== id));
      setError(null);
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <>
      <PageTitle title="Saved runs">Save a run from the Banker's Algorithm page. Only this browser can see them.</PageTitle>

      {error && <Result bad title={error} />}
      {!runs && !error && <p>Loading…</p>}
      {runs?.length === 0 && <p>Nothing saved yet.</p>}

      <ul>
        <AnimatePresence initial={false}>
          {runs?.map((run) => (
            <motion.li
              key={run.id}
              layout
              exit={{ opacity: 0 }}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3"
            >
              <div className="min-w-0">
                <p className="font-bold break-words">{run.name}</p>
                <p className="text-soft">
                  {run.safe ? 'Safe' : <span className="text-stuck">Unsafe</span>}, {run.system.alloc.length} processes,
                  saved {new Date(run.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => openSystem(run.system)}>Open</Button>
                <Button onClick={() => handleDelete(run.id)} aria-label={`Delete ${run.name}`}>
                  Delete
                </Button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
