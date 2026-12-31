// Small building blocks shared by every page.

export function PageTitle({ title, children }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      {children && <p className="mt-2 max-w-xl">{children}</p>}
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <section className="mb-10 max-w-full">
      {title && <h2 className="mb-3 text-lg font-bold">{title}</h2>}
      {children}
    </section>
  );
}

export function Button({ primary = false, ...props }) {
  const look = primary ? 'bg-ink text-page enabled:hover:bg-ink/80' : 'enabled:hover:bg-mark';
  return (
    <button
      type="button"
      className={`cursor-pointer border border-ink px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-30 ${look}`}
      {...props}
    />
  );
}

// The answer to the page's question, in large type. Red only when it is bad news.
export function Result({ bad = false, title, children }) {
  return (
    <div role="status" className="mb-8">
      <p className={`text-2xl font-bold ${bad ? 'text-stuck' : ''}`}>{title}</p>
      {children && <p className="mt-1 max-w-2xl">{children}</p>}
    </div>
  );
}

export const inputClass = 'border border-ink bg-page px-2 py-1.5 focus:outline-3 focus:outline-mark';

// A box that only accepts whole numbers of 0 or more.
export function NumberInput({ value, onChange, max = 999, ...props }) {
  function handleChange(event) {
    const typed = Math.floor(Number(event.target.value));
    onChange(Math.min(max, Math.max(0, typed || 0)));
  }
  return (
    <input
      type="number"
      min="0"
      max={max}
      value={String(value)}
      onChange={handleChange}
      onFocus={(event) => event.target.select()}
      className="h-9 w-12 text-center hover:bg-mark/40 focus:bg-mark focus:outline-none"
      {...props}
    />
  );
}

// Formats [3, 0, 2] with names [A, B, C] as "3 A, 2 C".
export function amounts(names, row) {
  const parts = names.map((name, r) => (row[r] === 0 ? null : `${row[r]} ${name}`)).filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'nothing';
}

// Formats [1, 3] as "P1, P3".
export function processList(processes) {
  return processes.map((p) => `P${p}`).join(', ');
}

// Formats [1, 3, 0] as "P1 → P3 → P0".
export function processOrder(processes) {
  return processes.map((p) => `P${p}`).join(' → ');
}
