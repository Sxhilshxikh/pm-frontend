import Icon from '../../components/Icon.jsx';
import SummaryCard from '../../components/SummaryCard.jsx';
import DataTable from '../records/DataTable.jsx';
import { matches } from '../records/search.js';
import { modules, teams, types, projectStates, teamLabel } from '../records/projectModules.js';
import ProjectTimeline from './ProjectTimeline.jsx';

function ProjectBreakdown({ title, rows, field, categories, onSelect }) {
  const totals = categories.map((label) => ({
    label,
    count: rows.filter((row) => row[field] === label).length,
  }));
  const scale = Math.max(1, ...totals.map((item) => item.count));
  return (
    <section className="panel breakdown">
      <h3>{title}</h3>
      {totals.map(({ label, count }) => (
        <button className="breakdown-row" key={label} onClick={() => onSelect(label)}>
          <span>{field === 'team' ? teamLabel(label) : label}</span>
          <span className="breakdown-track" aria-hidden="true">
            <span style={{ width: (100 * count) / scale + '%' }} />
          </span>
          <strong>{count}</strong>
        </button>
      ))}
    </section>
  );
}

export default function Overview({ data, query, edit, navigate, availableModules, user }) {
  const projects = data.projects;
  const active = projects.filter((row) => row.status === 'Active').length;
  const atRisk = projects.filter(
    (row) => row.status !== 'Closed' && ['At risk', 'Off track'].includes(row.health),
  ).length;
  const closed = projects.filter((row) => row.status === 'Closed').length;
  const queue = [
    {
      key: 'tasks',
      filter: 'Blocked',
      text: 'Blocked tasks',
      hint: 'Work that needs help moving forward',
      tone: 'red',
      count: data.tasks.filter((r) => r.status === 'Blocked').length,
    },
    {
      key: 'projects',
      filter: 'Pending approval',
      text: 'Project approvals',
      hint: 'Requests waiting for a decision',
      tone: 'amber',
      count: projects.filter((p) => p.status === 'Pending approval').length,
    },
    {
      key: 'time',
      filter: 'Submitted',
      text: user.role === 'Member' ? 'Submitted timesheets' : 'Timesheets to review',
      hint: 'Submitted effort awaiting approval',
      tone: 'blue',
      count: data.time.filter((r) => r.status === 'Submitted').length,
    },
  ];
  const statuses = [
    {
      label: 'Total projects',
      count: projects.length,
      icon: 'folder',
      tone: 'blue',
      open: () => navigate('projects'),
    },
    {
      label: 'Active projects',
      count: active,
      icon: 'activity',
      tone: 'green',
      open: () => navigate('projects', 'Active'),
    },
    {
      label: 'At-risk projects',
      count: atRisk,
      icon: 'warning',
      tone: 'amber',
      open: () => navigate('projects', '', 'Needs attention'),
    },
    {
      label: 'Closed projects',
      count: closed,
      icon: 'circle',
      tone: 'purple',
      open: () => navigate('projects', 'Closed'),
    },
  ];
  const visible = projects.filter((p) => matches(p, query, data)).slice(0, 5);
  return (
    <>
      <div className="summary-grid" role="group" aria-label="Project status">
        {statuses.map(({ label, count, icon, tone, open }) => (
          <SummaryCard key={label} label={label} count={count} icon={icon} tone={tone} onClick={open} />
        ))}
      </div>
      <ProjectTimeline projects={projects} />
      <div className="dashboard-grid">
        <section className="panel attention-panel">
          <div className="panel-head">
            <div>
              <h2>Needs attention</h2>
              <p>Review items that need a decision or next step.</p>
            </div>
          </div>
          <div className="queue">
            {queue.map((item) => (
              <button
                className="queue-row"
                key={item.key}
                onClick={() => navigate(item.key, item.filter)}
              >
                <span className={'queue-dot ' + item.tone} aria-hidden="true" />
                <span>
                  <strong>{item.text}</strong>
                  <small>{item.hint}</small>
                </span>
                <b>{item.count}</b>
                <Icon name="arrow" size={15} />
              </button>
            ))}
          </div>
          <button
            className="text-button attention-link"
            onClick={() => navigate('projects', '', 'Needs attention')}
          >
            Review at-risk projects <Icon name="arrow" size={15} />
          </button>
        </section>
        <section className="panel breakdown-panel">
          <div className="panel-head">
            <div>
              <h2>Portfolio breakdown</h2>
              <p>Project counts by status, team, and type</p>
            </div>
          </div>
          <div className="breakdown-grid">
            <ProjectBreakdown
              title="Projects by status"
              rows={projects}
              field="status"
              categories={projectStates}
              onSelect={(value) => navigate('projects', value)}
            />
            <ProjectBreakdown
              title="Projects by team"
              rows={projects}
              field="team"
              categories={teams}
              onSelect={(value) => navigate('projects', '', '', { team: value })}
            />
            <ProjectBreakdown
              title="Projects by type"
              rows={projects}
              field="type"
              categories={types}
              onSelect={(value) => navigate('projects', '', '', { type: value })}
            />
          </div>
        </section>
      </div>
      <section className="panel portfolio-panel">
        <div className="panel-head">
          <div>
            <h2>Project portfolio</h2>
            <p>Internal and client projects across your teams</p>
          </div>
          <button className="text-button" onClick={() => navigate('projects')}>
            View all <Icon name="arrow" size={15} />
          </button>
        </div>
        <DataTable
          moduleKey="projects"
          rows={visible}
          data={data}
          compact
          edit={(row) => edit('projects', row)}
        />
      </section>
      <section className="panel modules-panel">
        <div className="panel-head">
          <div>
            <h2>Project modules</h2>
            <p>Open a module to manage its records</p>
          </div>
        </div>
        <div className="module-grid">
          {availableModules
            .map((key) => [key, modules[key]])
            .map(([key, spec]) => (
              <button className="module-link" key={key} onClick={() => navigate(key)}>
                <span className="module-icon">
                  <Icon name={spec.icon} size={18} />
                </span>
                <strong>{spec.name}</strong>
                <Icon name="chevron" size={15} />
              </button>
            ))}
        </div>
      </section>
    </>
  );
}
