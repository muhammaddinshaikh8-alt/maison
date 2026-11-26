// Standard women's conversion chart (EU / UK / US / foot length in cm).
const ROWS = [
  ["36", "3", "5", "22.8"],
  ["37", "4", "6", "23.5"],
  ["38", "5", "7", "24.1"],
  ["39", "6", "8", "24.8"],
  ["40", "7", "9", "25.4"],
  ["41", "8", "10", "26.0"],
];

export default function SizeChart() {
  return (
    <div className="mb-10 overflow-x-auto">
      <table className="w-full min-w-[420px] border-collapse text-center text-sm">
        <thead>
          <tr className="border-b border-espresso">
            {["EU", "UK", "US", "Foot length (cm)"].map((h) => (
              <th key={h} className="px-3 py-3 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-taupe">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r[0]} className="border-b border-beige">
              {r.map((c, i) => <td key={i} className="px-3 py-3">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
