import { useState } from 'react';
import ResourceGraph from '../components/ResourceGraph.jsx';
import { inputClass, PageTitle, processList, Result } from '../components/ui.jsx';
import { detectDeadlock } from '../lib/detection.js';

export default function GraphPage({ system }) {
  const [layout, setLayout] = useState('columns');
  const { deadlocked } = detectDeadlock(system);

  return (
    <>
      <PageTitle title="Resource graph" />

      {deadlocked.length > 0 ? (
        <Result bad title={`Deadlock: ${processList(deadlocked)}`}>
          Follow the arrows from any of them and you end up going round in a loop.
        </Result>
      ) : (
        <Result title="No deadlock" />
      )}

      <label className="mb-4 block">
        Layout
        <select value={layout} onChange={(event) => setLayout(event.target.value)} className={`${inputClass} ml-2`}>
          <option value="columns">Two columns</option>
          <option value="circle">Circle</option>
        </select>
      </label>

      <figure className="max-w-2xl">
        <ResourceGraph system={system} deadlocked={deadlocked} layout={layout} />
        <figcaption className="mt-4 text-sm text-soft">
          Circles are processes. Boxes are resources, with one dot for each unit. A solid arrow means the process holds
          the resource. A dashed arrow means it is waiting for it. A number on an arrow is how many units, when it is
          more than one.
        </figcaption>
      </figure>
    </>
  );
}
