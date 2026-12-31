import { useState } from 'react';
import SpeedChart from '../components/SpeedChart.jsx';
import { Button, PageTitle, Section } from '../components/ui.jsx';
import { measure, SIZES } from '../lib/benchmark.js';

// Lets the browser redraw before we carry on.
const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

export default function SpeedPage() {
  const [points, setPoints] = useState([]);
  const [progress, setProgress] = useState(null); // null = not running

  async function run() {
    setProgress(0);
    measure(SIZES[0]); // warm up: JavaScript gets faster after the first few calls
    const results = [];
    for (const size of SIZES) {
      results.push(measure(size));
      setProgress(results.length);
      await pause();
    }
    setPoints(results);
    setProgress(null);
  }

  return (
    <>
      <PageTitle title="Speed test">
        How much slower does Banker's Algorithm get as you add processes? This times the slowest kind of system on your
        own device.
      </PageTitle>

      <div className="mb-8 flex items-center gap-3">
        <Button primary disabled={progress !== null} onClick={run}>
          {points.length > 0 ? 'Run again' : 'Run'}
        </Button>
        {progress !== null && (
          <span role="status">
            {progress} of {SIZES.length}
          </span>
        )}
      </div>

      {points.length > 0 && (
        <>
          <figure className="mb-10 max-w-2xl">
            <SpeedChart points={points} />
          </figure>
          <Section title="Why it curves">
            <p className="max-w-xl">
              Each round may look at every process, and there can be one round per process. Each look compares every
              resource type. That is O(n² × m): twice the processes takes about four times as long. Small systems sit
              above the curve because fixed costs matter more there.
            </p>
          </Section>
          <Section title="The numbers">
            <table className="text-right tabular-nums">
              <thead>
                <tr className="border-b border-ink">
                  <th scope="col" className="pr-8 pb-1 font-medium">Processes</th>
                  <th scope="col" className="pb-1 font-medium">µs per check</th>
                </tr>
              </thead>
              <tbody>
                {points.map(({ count, time }) => (
                  <tr key={count}>
                    <td className="py-0.5 pr-8">{count}</td>
                    <td>{time.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </>
      )}
    </>
  );
}
