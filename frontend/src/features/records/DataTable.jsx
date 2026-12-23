import Icon from '../../components/Icon.jsx';
import TablePagination, { useTablePagination } from '../../components/TablePagination.jsx';
import { Chip } from '../../components/controls.jsx';
import { modules, labels, currency, prettyDate, financials, teamLabel } from './projectModules.js';

export default function DataTable({ moduleKey, rows, data, edit, compact = false, showMargin = true }) {
  const spec = modules[moduleKey];
  const pagination = useTablePagination(rows, moduleKey);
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
    if (key === 'startDate' || key === 'estimatedEndDate')
      return prettyDate(value || (key === 'estimatedEndDate' ? row.date : ''));
    if (key === 'projectId') return data.projects.find((p) => p.id === value)?.name || '—';
    if (key === 'team') return teamLabel(value) || '-';
    if (key === 'projectLead') return data.projects.find((p) => p.id === row.projectId)?.owner || '-';
    if (key === 'margin') return currency(financials(data, row.projectId).margin);
    if (key === 'amount' || key === 'rate') return currency(value);
    return value ?? '—';
  }
  const headers = compact ? ['name', 'team', 'status', 'estimatedEndDate'] : spec.columns.filter((key) => showMargin || key !== 'margin');
  return (
    <div className={compact ? 'table-wrap compact-table' : 'table-wrap'}>
      <table>
        <thead>
          <tr>
            {headers.map((key) => (
              <th key={key}>
                {moduleKey === 'resources' && ['name', 'role', 'date', 'projectLead'].includes(key)
                  ? { name: 'Team member', role: 'Work role', date: 'Week starting', projectLead: 'Project lead' }[key]
                  : moduleKey === 'milestones' && key === 'date'
                    ? 'Due date'
                    : moduleKey === 'milestones' && key === 'startDate'
                      ? 'Start date'
                      : key === 'name' && moduleKey === 'projects'
                  ? 'Project'
                  : key === 'owner' && moduleKey === 'projects'
                    ? 'Project Lead'
                    : labels[key] || spec.fields.find((f) => f.key === key)?.label || key}
              </th>
            ))}
            <th>
              <span className="sr-only">Open record</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {pagination.rows.map((row) => (
            <tr key={row.id}
              style={{ cursor: 'pointer' }}
              onClick={(event) => {
                if (!event.target.closest('button, a, input, select, textarea')) edit(row);
              }}>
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
      <TablePagination pagination={pagination} />
    </div>
  );
}
