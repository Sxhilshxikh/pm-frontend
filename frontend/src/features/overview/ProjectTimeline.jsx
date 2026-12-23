const dateLabel = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const series = [
  { key: 'Internal', color: 'var(--chart-internal, #087f77)' },
  { key: 'Client', color: 'var(--chart-client, #4e78b6)' },
];

function targetMonths(projects) {
  const months = projects
    .map((project) => (project.estimatedEndDate ?? project.date)?.slice(0, 7))
    .filter((month) => /^\d{4}-\d{2}$/.test(month))
    .sort();
  const latest = months.at(-1) || new Date().toISOString().slice(0, 7);
  const [year, month] = latest.split('-').map(Number);
  const counts = new Map();
  for (const project of projects) {
    const key = (project.estimatedEndDate ?? project.date)?.slice(0, 7);
    if (!key) continue;
    const count = counts.get(key) || { Internal: 0, Client: 0 };
    if (Object.hasOwn(count, project.type)) count[project.type]++;
    counts.set(key, count);
  }
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 6 + index, 1));
    const id = date.toISOString().slice(0, 7);
    return {
      id,
      label: dateLabel.format(date),
      year: date.getUTCFullYear(),
      ...(counts.get(id) || { Internal: 0, Client: 0 }),
    };
  });
}

export default function ProjectTimeline({ projects }) {
  const months = targetMonths(projects);
  const peak = Math.max(2, ...months.flatMap((month) => series.map(({ key }) => month[key])));
  const step = Math.ceil(peak / 2);
  const x = (index) => 105 + 138 * index;
  const y = (count) => 164 - (132 * count) / (step * 2);
  return (
    <section className="panel timeline-panel">
      <div className="panel-head">
        <div>
          <h2>Project timeline</h2>
          <p>Estimated end dates grouped by month and project type</p>
        </div>
        <span className="chart-range">6 months</span>
      </div>
      <div className="timeline-body">
        <div className="chart-legend">
          {series.map(({ key, color }) => (
            <span key={key}>
              <i style={{ background: color }} />
              <strong>{months.reduce((sum, month) => sum + month[key], 0)}</strong> {key}
            </span>
          ))}
        </div>
        <div className="chart-scroll">
          <svg
            className="timeline-chart"
            viewBox="0 0 900 200"
            role="img"
            aria-labelledby="timeline-title timeline-description"
          >
            <title id="timeline-title">Estimated project end dates by month</title>
            <desc id="timeline-description">
              Internal and client project counts for six months ending with the latest scheduled
              target. View monthly counts below for the data.
            </desc>
            {[0, step, step * 2].map((tick) => (
              <g key={tick}>
                <line x1="40" x2="870" y1={y(tick)} y2={y(tick)} className="chart-gridline" />
                <text x="32" y={y(tick) + 4} textAnchor="end">
                  {tick}
                </text>
              </g>
            ))}
            {months.map((month, index) => (
              <text key={month.id} x={x(index)} y="188" textAnchor="middle">
                {month.label}
              </text>
            ))}
            {series.map(({ key, color }, seriesIndex) => (
              <g key={key} fill={color}>
                {months.map((month, index) => (
                  <rect
                    key={month.id}
                    x={x(index) + (seriesIndex === 0 ? -31 : 4)}
                    y={y(month[key])}
                    width="27"
                    height={y(0) - y(month[key])}
                    rx="4"
                  >
                    <title>
                      {month.label} {month.year}: {month[key]} {key.toLowerCase()}
                    </title>
                  </rect>
                ))}
              </g>
            ))}
          </svg>
        </div>
        <details className="chart-details">
          <summary>View monthly counts</summary>
          <table>
            <thead>
              <tr>
                <th>Month</th>
                {series.map(({ key }) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {months.map((month) => (
                <tr key={month.id}>
                  <td>
                    {month.label} {month.year}
                  </td>
                  {series.map(({ key }) => (
                    <td key={key}>{month[key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}
