import Icon from '../../components/Icon.jsx';
import { Chip } from '../../components/controls.jsx';
import { modules, labels, currency, prettyDate, financials } from './projectModules.js';

export default function DataTable({ moduleKey, rows, data, edit, compact = false }) {
  const spec = modules[moduleKey];
  function display(row, key) {
    const value = row[key];
    if (key === 'name')
      return (
        <button className="row-link" onClick={() => edit(row)}>
          <strong>{value}</strong>
          <small>{row.id}</small>
        </button>
      );
    if (key === 'status' || key === 'priority') return <Chip value={value} />;
    if (key === 'type')
      return <span className={'type ' + (value === 'Client' ? 'client' : '')}>{value}</span>;
    if (key === 'date') return prettyDate(value);
    if (key === 'projectId') return data.projects.find((p) => p.id === value)?.name || '—';
    if (key === 'margin') return currency(financials(data, row.projectId).margin);
    if (key === 'amount' || key === 'rate') return currency(value);
    return value ?? '—';
  }
  const headers = compact ? ['name', 'team', 'status', 'date'] : spec.columns;
  return (
    <div className={compact ? 'table-wrap compact-table' : 'table-wrap'}>
      <table>
        <thead>
          <tr>
            {headers.map((key) => (
              <th key={key}>
                {key === 'name' && moduleKey === 'projects'
                  ? 'Project'
                  : labels[key] || spec.fields.find((f) => f.key === key)?.label || key}
              </th>
            ))}
            <th>
              <span className="sr-only">Open record</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {headers.map((key) => (
                <td key={key}>{display(row, key)}</td>
              ))}
              <td>
                <button
                  className="row-arrow"
                  aria-label={'Open ' + row.name}
                  onClick={() => edit(row)}
                >
                  <Icon name="chevron" size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div className="empty">No records match this view.</div>}
    </div>
  );
}
