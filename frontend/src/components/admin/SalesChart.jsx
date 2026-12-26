import { formatRupees, compactRupees } from "../../utils/adminHelpers";

function SalesChart({ points, period }) {
  if (!points || points.length === 0) {
    return (
      <p className="py-10 text-center text-gray-600">
        Is period mein koi sales data nahi hai.
      </p>
    );
  }

  const W = 720;
  const H = 300;
  const padL = 60;
  const padR = 12;
  const padT = 16;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const max = Math.max(...points.map((p) => p.sales), 1);
  const pow = 10 ** Math.floor(Math.log10(max));
  const top = Math.ceil(max / pow) * pow;
  const ticks = [0, 1, 2, 3, 4].map((i) => (top * i) / 4);

  const slot = plotW / points.length;
  const barW = Math.min(slot * 0.6, 56);
  const every = Math.ceil(points.length / 10);
  const shortLabel = (l) => (period === "daily" ? l.slice(5) : l);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      role="img"
      aria-label="Sales chart"
    >
      {ticks.map((t) => {
        const y = padT + plotH - (t / top) * plotH;
        return (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e5e7eb" />
            <text
              x={padL - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#6b7280"
            >
              {compactRupees(t)}
            </text>
          </g>
        );
      })}

      {points.map((p, i) => {
        const h = (p.sales / top) * plotH;
        const x = padL + i * slot + (slot - barW) / 2;
        const y = padT + plotH - h;
        return (
          <g key={p.label}>
            <rect x={x} y={y} width={barW} height={h} rx="3" fill="#7B1E3A">
              <title>{`${p.label}: ${formatRupees(p.sales)} (${p.orders} orders)`}</title>
            </rect>
            {i % every === 0 && (
              <text
                x={x + barW / 2}
                y={H - padB + 16}
                textAnchor="middle"
                fontSize="10"
                fill="#6b7280"
              >
                {shortLabel(p.label)}
              </text>
            )}
          </g>
        );
      })}

      <line
        x1={padL}
        x2={W - padR}
        y1={padT + plotH}
        y2={padT + plotH}
        stroke="#9ca3af"
      />
    </svg>
  );
}

export default SalesChart;
