import Icon from '../../components/Icon.jsx';
import { Picker } from '../../components/controls.jsx';
import DataTable from './DataTable.jsx';
import { matches } from './search.js';
import {
  modules,
  teams,
  types,
  projectStates,
  currency,
  currencyCode,
  financials,
} from './projectModules.js';

export default function ModulePage({ page, data, query, edit, filters, setFilters }) {
  const spec = modules[page];
  const { status, project, team, type, health } = filters;
  const rows = data[page].filter(
    (r) =>
      matches(r, query, data) &&
      (!status || r.status === status) &&
      (!project || r.projectId === project) &&
      (!team || r.team === team) &&
      (!type || r.type === type) &&
      (!health || (r.status !== 'Closed' && ['At risk', 'Off track'].includes(r.health))),
  );
  const choices = spec.fields.find((f) => f.key === 'status')?.choices;
  const set = (key, value) => setFilters({ ...filters, [key]: value });
  return (
    <>
      {page === 'close' && (
        <div className="finance-grid">
          {['revenue', 'cost', 'margin'].map((key) => {
            const totals = data.projects
              .filter((p) => !project || p.id === project)
              .reduce((sum, p) => sum + financials(data, p.id)[key], 0);
            return (
              <div className="metric" key={key}>
                <span className="metric-label">
                  {{ revenue: 'Invoiced revenue', cost: 'Incurred cost', margin: 'Margin' }[key]}
                </span>
                <strong>{currency(totals)}</strong>
                <span className="metric-detail">
                  {currencyCode} · {project ? 'selected project' : 'all projects'}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <section className="panel">
        <div className="panel-head module-head">
          <div>
            <h2>{page === 'projects' ? 'Project portfolio' : spec.name}</h2>
            <p>
              {rows.length} {rows.length === 1 ? 'record' : 'records'}
            </p>
          </div>
          <div className="filters">
            <Icon name="filter" size={17} />
            {page === 'projects' ? (
              <>
                <Picker
                  label="Filter by team"
                  empty="All teams"
                  options={teams}
                  value={team}
                  onChange={(v) => set('team', v)}
                />
                <Picker
                  label="Filter by project type"
                  empty="All types"
                  options={types}
                  value={type}
                  onChange={(v) => set('type', v)}
                />
                <Picker
                  label="Filter by health"
                  empty="Any health"
                  options={['Needs attention']}
                  value={health}
                  onChange={(v) => set('health', v)}
                />
              </>
            ) : (
              <Picker
                label="Filter by project"
                empty="All projects"
                options={data.projects}
                value={project}
                onChange={(v) => set('project', v)}
              />
            )}
            {choices && (
              <Picker
                label="Filter by status"
                empty="All statuses"
                options={page === 'projects' ? projectStates : choices}
                value={status}
                onChange={(v) => set('status', v)}
              />
            )}
          </div>
        </div>
        <DataTable moduleKey={page} rows={rows} data={data} edit={(row) => edit(page, row)} />
      </section>
    </>
  );
}
