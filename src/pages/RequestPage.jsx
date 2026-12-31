import { useState } from 'react';
import { computeNeed, requestResources } from '../../shared/bankers.js';
import Matrix from '../components/Matrix.jsx';
import { amounts, Button, inputClass, PageTitle, processOrder, Result, Section } from '../components/ui.jsx';

export default function RequestPage({ system, setSystem }) {
  const [process, setProcess] = useState(0);
  const [wanted, setWanted] = useState(system.names.map(() => 0));
  const [answer, setAnswer] = useState(null);

  function handleSubmit() {
    const result = requestResources(system, process, wanted);
    setAnswer({ ...result, title: `P${process} asked for ${amounts(system.names, wanted)}` });
    if (result.granted) setSystem(result.system);
  }

  return (
    <>
      <PageTitle title="Resource request">
        When a process asks for more, the system agrees only if everyone could still finish afterwards.
      </PageTitle>

      <Section>
        <div className="mb-5 flex flex-wrap items-end gap-x-6 gap-y-4">
          <select aria-label="Process" value={process} onChange={(event) => setProcess(Number(event.target.value))} className={`${inputClass} h-[38px]`}>
            {system.alloc.map((_, p) => (
              <option key={p} value={p}>
                P{p}
              </option>
            ))}
          </select>
          <Matrix names={system.names} singleRow groups={[{ label: 'asks for', rows: [wanted], onChange: ([row]) => setWanted(row) }]} />
        </div>
        <Button primary disabled={wanted.every((value) => value === 0)} onClick={handleSubmit}>
          Send request
        </Button>
      </Section>

      {answer && (
        <Result bad={!answer.granted} title={`${answer.title}: ${answer.granted ? 'granted' : 'refused'}`}>
          {answer.reason}
          {answer.granted && ` A safe order is ${processOrder(answer.sequence)}.`}
        </Result>
      )}

      <Section title="The system now">
        <Matrix
          names={system.names}
          groups={[
            { label: 'Holds now', rows: system.alloc },
            { label: 'Could still need', rows: computeNeed(system) },
          ]}
        />
        <p className="mt-3">Free: {amounts(system.names, system.avail)}</p>
      </Section>
    </>
  );
}
