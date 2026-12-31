import { computeNeed } from '../../shared/bankers.js';
import { LIMITS, validateSystem } from '../../shared/validate.js';
import Matrix from '../components/Matrix.jsx';
import { Button, inputClass, PageTitle, Section } from '../components/ui.jsx';
import { SCENARIOS } from '../lib/scenarios.js';

// Grow or shrink a list, filling new places with fill(index).
function resize(list, length, fill) {
  return Array.from({ length }, (_, i) => list[i] ?? fill(i));
}

function resizeSystem(system, processes, resources) {
  const grid = (rows) =>
    resize(rows, processes, () => []).map((row) => resize(row, resources, () => 0));
  return {
    names: resize(system.names, resources, (i) => String.fromCharCode(65 + i)),
    alloc: grid(system.alloc),
    max: grid(system.max),
    request: grid(system.request),
    avail: resize(system.avail, resources, () => 0),
  };
}

function Picker({ label, value, limit, onChange }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(Number(event.target.value))} className={`${inputClass} ml-2`}>
        {Array.from({ length: limit }, (_, i) => (
          <option key={i}>{i + 1}</option>
        ))}
      </select>
    </label>
  );
}

export default function SetupPage({ system, setSystem }) {
  const processes = system.alloc.length;
  const resources = system.names.length;
  const errors = validateSystem(system);
  const update = (change) => setSystem({ ...system, ...change });

  return (
    <>
      <PageTitle title="Setup">
        Fill in what each process holds and the most it could ever ask for, or load an example.
      </PageTitle>

      <Section title="Examples">
        <ul>
          {SCENARIOS.map((scenario) => (
            <li key={scenario.key} className="mb-2 sm:mb-1 sm:flex">
              <button
                onClick={() => setSystem(scenario.system)}
                className="block w-48 shrink-0 cursor-pointer text-left font-medium underline underline-offset-3 hover:bg-mark"
              >
                {scenario.label}
              </button>
              <span className="text-soft">{scenario.description}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Processes and resources">
        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Picker label="Processes" value={processes} limit={LIMITS.processes} onChange={(n) => setSystem(resizeSystem(system, n, resources))} />
          <Picker label="Resource types" value={resources} limit={LIMITS.resources} onChange={(n) => setSystem(resizeSystem(system, processes, n))} />
          <Button onClick={() => setSystem(resizeSystem({ ...system, alloc: [], max: [], request: [], avail: [] }, processes, resources))}>
            Set all to 0
          </Button>
        </div>

        <Matrix
          names={system.names}
          groups={[
            { label: 'Holds now', rows: system.alloc, onChange: (alloc) => update({ alloc }) },
            { label: 'Maximum', rows: system.max, onChange: (max) => update({ max }) },
            { label: 'Could still need', rows: computeNeed(system) },
          ]}
        />
        {errors.length > 0 && (
          <p role="status" className="mt-3 font-medium text-stuck">
            {errors[0]}
            {errors.length > 1 && ` (and ${errors.length - 1} more)`}
          </p>
        )}
      </Section>

      <div className="flex flex-wrap gap-x-14">
        <Section>
          <Matrix
            names={system.names}
            singleRow
            groups={[{ label: 'Free', rows: [system.avail], onChange: ([avail]) => update({ avail }) }]}
          />
        </Section>
        <Section>
          <fieldset>
            <legend className="mb-1 font-bold">Resource names</legend>
            <div className="flex flex-wrap gap-2">
              {system.names.map((name, r) => (
                <input
                  key={r}
                  value={name}
                  maxLength="12"
                  aria-label={`Name of resource ${r + 1}`}
                  onChange={(event) =>
                    update({ names: system.names.map((old, i) => (i === r ? event.target.value : old)) })
                  }
                  className={`${inputClass} w-24`}
                />
              ))}
            </div>
          </fieldset>
        </Section>
      </div>
    </>
  );
}
