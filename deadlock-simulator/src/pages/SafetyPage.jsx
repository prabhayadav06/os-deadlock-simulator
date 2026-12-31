import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { checkSafety } from '../../shared/bankers.js';
import { amounts, Button, inputClass, PageTitle, processList, processOrder, Result, Section } from '../components/ui.jsx';
import { saveRun } from '../lib/api.js';

export default function SafetyPage({ system }) {
  // The whole answer is worked out at once. Stepping only changes how much we show.
  const { safe, sequence, steps } = checkSafety(system);
  const [shown, setShown] = useState(0);
  const finished = shown === steps.length;

  const stuck = system.alloc.map((_, p) => p).filter((p) => !sequence.includes(p));

  return (
    <>
      <PageTitle title="Banker's Algorithm">
        Is there an order in which every process can finish, even if each one asks for its maximum?
      </PageTitle>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <Button primary disabled={finished} onClick={() => setShown(shown + 1)}>
          Next step
        </Button>
        <Button disabled={shown === 0} onClick={() => setShown(shown - 1)}>
          Back
        </Button>
        <Button disabled={finished} onClick={() => setShown(steps.length)}>
          Show all
        </Button>
        <span className="ml-2 tabular-nums">
          {shown} of {steps.length}
        </span>
      </div>

      {finished &&
        (safe ? (
          <Result title={`Safe: ${processOrder(sequence)}`} />
        ) : (
          <Result bad title={`Unsafe: ${processList(stuck)} might never finish`}>
            This is a risk of deadlock. It has not happened yet.
          </Result>
        ))}

      <Section>
        <p className="border-t border-ink py-3">
          <strong>Start.</strong> Free: {amounts(system.names, system.avail)}.
        </p>
        <ol>
          <AnimatePresence initial={false}>
            {steps.slice(0, shown).map((step) => (
              <motion.li
                key={step.process}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="border-t border-line py-3"
              >
                <strong>P{step.process}</strong> could need {amounts(system.names, step.need)}, and that is free. It
                finishes and gives back {amounts(system.names, step.released)}. Free now:{' '}
                {amounts(system.names, step.after)}.
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </Section>

      <SaveForm system={system} />
    </>
  );
}

function SaveForm({ system }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState(null); // { tone, text }
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setSaving(true);
    try {
      const run = await saveRun(name, system);
      setStatus({ tone: '', text: `Saved “${run.name}”.` });
      setName('');
    } catch (error) {
      setStatus({ tone: 'text-stuck', text: error.message });
    }
    setSaving(false);
  }

  return (
    <Section title="Save this run">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          aria-label="Run name"
          maxLength="60"
          required
          className={`${inputClass} w-64`}
        />
        <Button type="submit" disabled={saving}>
          Save
        </Button>
        <span role="status" className={status?.tone}>
          {status?.text}
        </span>
      </form>
    </Section>
  );
}
