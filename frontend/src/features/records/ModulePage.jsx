import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Picker } from '../../components/controls.jsx';
import DataTable from './DataTable.jsx';
import TaskBoard from './TaskBoard.jsx';
import { matches } from './search.js';
import {
  modules,
  teams, teamLabel,
  types,
  projectStates,
  currency,
  currencyCode,
  financials,
} from './projectModules.js';

export default function ModulePage({
  page,
  data,
  availableModules,
  query,
  edit,
  filters,
  setFilters,
  moveTask,
  canWriteTasks,
  user,
}) {
  const [taskView, setTaskView] = useState('board');
  const spec = modules[page];
  const tasks = page === 'tasks';
  const { status, project, team, type, health, milestone = '' } = filters;
  const selectedProject = tasks ? data.projects.find((item) => item.id === project) : undefined;
  const panelTitle = tasks ? selectedProject?.name || 'All projects' : spec.name;
  const rows = data[page].filter(
    (r) =>
      matches(r, query, data) &&
      (!status || r.status === status) &&
      (!project || r.projectId === project) &&
      (page !== 'milestones' || !milestone || r.name === milestone) &&
      (!team || r.team === team) &&
      (!type || r.type === type) &&
      (!health || (r.status !== 'Closed' && ['At risk', 'Off track'].includes(r.health))),
  );
  const choices = spec.fields.find((f) => f.key === 'status')?.choices;
  const milestoneOptions = page === 'milestones'
    ? [...new Set([...(spec.fields.find((f) => f.key === 'name')?.choices ?? []), ...data.milestones.map((row) => row.name).filter(Boolean)])]
    : [];
  const recordLabel = tasks ? 'task' : 'record';
  const set = (key, value) => setFilters({ ...filters, [key]: value });
  const canSeeRevenue = availableModules.includes('billing');
  const canSeeCosts = availableModules.includes('costs');
  const canSeeMargin = canSeeRevenue && canSeeCosts;
  return (
    <>
      {page === 'close' && (canSeeRevenue || canSeeCosts) && (
        <div className="finance-grid">
          {Object.entries({ revenue: canSeeRevenue, cost: canSeeCosts, margin: canSeeMargin })
            .filter(([, visible]) => visible)
            .map(([key]) => {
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
      <section className={tasks ? 'panel task-workspace' : 'panel module-workspace'}>
        <div className="panel-head module-head">
          <div>
            <h2>{page === 'projects' ? 'Project portfolio' : panelTitle}</h2>
            <p>
              {`${rows.length} ${recordLabel}${rows.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <div className="filters">
            <Icon name="filter" size={17} />
            {page === 'projects' ? (
              <>
                <Picker
                  label="Filter by team"
                  empty="All teams"
                  options={teams.map((id) => ({ id, name: teamLabel(id) }))}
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
            {page === 'milestones' && (
              <Picker
                label="Filter by milestone"
                empty="All milestones"
                options={milestoneOptions}
                value={milestone}
                onChange={(v) => set('milestone', v)}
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
        {tasks && (
          <div className="task-views" role="group" aria-label="Task view">
            <button type="button" aria-pressed={taskView === 'board'} onClick={() => setTaskView('board')}>
              <Icon name="board" size={17} /> Board
            </button>
            <button type="button" aria-pressed={taskView === 'list'} onClick={() => setTaskView('list')}>
              <Icon name="list" size={17} /> List
            </button>
          </div>
        )}
        {tasks && taskView === 'board' ? (
          <TaskBoard
            rows={rows}
            projects={data.projects}
            showProject={!selectedProject}
            edit={(row, nextStatus) => edit('tasks', row, nextStatus)}
            moveTask={moveTask}
            canWrite={canWriteTasks}
            user={user}
          />
        ) : (
          <DataTable moduleKey={page} rows={rows} data={data} showMargin={canSeeMargin} edit={(row) => edit(page, row)} />
        )}
      </section>
    </>
  );
}
