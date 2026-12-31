import { Fragment } from 'react';
import { NumberInput } from './ui.jsx';

// One table with several matrices side by side, the way textbooks print them.
//   groups: [{ label, rows, onChange }]   leave out onChange for read-only
//   singleRow: one row that is not about a process, so it gets no P0 in front
export default function Matrix({ names, groups, singleRow = false }) {
  function updateCell(group, p, r, value) {
    group.onChange(
      group.rows.map((row, i) => (i === p ? row.map((old, j) => (j === r ? value : old)) : row))
    );
  }

  return (
    <div className="overflow-x-auto pb-1">
      <table className="border-collapse text-center tabular-nums">
        <thead>
          <tr>
            {!singleRow && <td />}
            {groups.map((group) => (
              <Fragment key={group.label}>
                <th scope="colgroup" colSpan={names.length} className="pb-1 text-left font-bold">
                  {group.label}
                </th>
                <td className="w-6 min-w-6" />
              </Fragment>
            ))}
          </tr>
          <tr className="text-sm text-soft">
            {!singleRow && <td />}
            {groups.map((group) => (
              <Fragment key={group.label}>
                {names.map((name, r) => (
                  <th key={r} scope="col" className="max-w-20 min-w-12 truncate px-1 pb-1 font-normal">
                    {name}
                  </th>
                ))}
                <td />
              </Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups[0].rows.map((_, p) => (
            <tr key={p}>
              {!singleRow && (
                <th scope="row" className="pr-3 text-left font-medium">
                  P{p}
                </th>
              )}
              {groups.map((group) => (
                <Fragment key={group.label}>
                  {group.rows[p].map((value, r) => (
                    <td key={r} className={`h-9 min-w-12 border ${group.onChange ? 'border-ink' : 'border-line'} ${value < 0 ? 'font-bold text-stuck' : ''}`}>
                      {group.onChange ? (
                        <NumberInput
                          value={value}
                          onChange={(next) => updateCell(group, p, r, next)}
                          aria-label={[group.label, !singleRow && `P${p}`, names[r]].filter(Boolean).join(', ')}
                        />
                      ) : (
                        value
                      )}
                    </td>
                  ))}
                  <td />
                </Fragment>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
