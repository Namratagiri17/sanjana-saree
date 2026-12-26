import { RANGE_OPTIONS } from "../../utils/adminHelpers";

function DateFilter({ value, onChange }) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="bg-white p-3 rounded-lg shadow flex flex-wrap items-end gap-3">
      <label className="text-sm">
        Date range
        <select
          value={value.range}
          onChange={(e) => onChange({ ...value, range: e.target.value })}
          className="block border rounded px-3 py-2 mt-1 bg-white"
        >
          {RANGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      {value.range === "custom" && (
        <>
          <label className="text-sm">
            From
            <input
              type="date"
              max={today}
              value={value.from}
              onChange={(e) => onChange({ ...value, from: e.target.value })}
              className="block border rounded px-3 py-2 mt-1 bg-white"
            />
          </label>
          <label className="text-sm">
            To
            <input
              type="date"
              max={today}
              value={value.to}
              onChange={(e) => onChange({ ...value, to: e.target.value })}
              className="block border rounded px-3 py-2 mt-1 bg-white"
            />
          </label>
          {(!value.from || !value.to) && (
            <p className="text-xs text-gray-500">
              Dono dates chuno, tab filter lagega.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default DateFilter;