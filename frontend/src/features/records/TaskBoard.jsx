import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Chip } from '../../components/controls.jsx';
import { prettyDate, taskStates } from './projectModules.js';
import '../../styles/task-board.css';

const lanes = {
  'To do': { tone: 'slate', icon: 'list' },
  'In progress': { tone: 'blue', icon: 'activity' },
  'In review': { tone: 'violet', icon: 'eye' },
  Blocked: { tone: 'red', icon: 'warning' },
  Done: { tone: 'green', icon: 'circle' },
};

export default function TaskBoard({ rows, projects, showProject, edit, moveTask, canWrite, user }) {
  const [dragged, setDragged] = useState(null);
  const [destination, setDestination] = useState('');
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState('');
  const projectsById = new Map(projects.map((project) => [project.id, project]));

  function clearDrag() {
    setDragged(null);
    setDestination('');
  }

  async function drop(event, status) {
    if (!dragged || moving) return;
    event.preventDefault();
    clearDrag();
    if (dragged.status === status) return;
    setError('');
    if (status === 'Blocked') {
      edit(dragged, status);
      return;
    }
    setMoving(true);
    try {
      await moveTask(dragged, status);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setMoving(false);
    }
  }

  return (
    <>
      {error && <p className="form-error task-board-error" role="alert">{error}</p>}
      {moving && <p className="sr-only" role="status">Updating task status…</p>}
      <div className="task-board-scroll" tabIndex={0} role="region" aria-label="Task status board">
        <div className="task-board">
          {taskStates.map((status) => {
            const tasks = rows.filter((task) => task.status === status);
            const dropTarget = dragged && destination === status && dragged.status !== status;
            const { tone, icon } = lanes[status];
            return (
              <section
                key={status}
                className={'task-lane' + (dropTarget ? ' task-lane-target' : '')}
                data-tone={tone}
                aria-label={status}
                onDragOver={(event) => {
                  if (!dragged || moving || dragged.status === status) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';
                  setDestination(status);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setDestination((current) => current === status ? '' : current);
                  }
                }}
                onDrop={(event) => drop(event, status)}
              >
                <div className="task-lane-head">
                  <span className="task-lane-icon"><Icon name={icon} size={16} /></span>
                  <h3>{status}</h3>
                  <span className="task-lane-count" title={`${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}>
                    {tasks.length}
                  </span>
                </div>
                {tasks.length ? (
                  <ul className="task-cards">
                    {tasks.map((task) => {
                      const project = projectsById.get(task.projectId);
                      const draggable = canWrite && !moving && project && project.status !== 'Closed' &&
                        (user.role !== 'Member' || task.ownerUserId === user.id);
                      const initials = task.owner?.trim().split(/\s+/).slice(0, 2)
                        .map((name) => name[0]).join('').toUpperCase();
                      return (
                        <li key={task.id}>
                          <button
                            type="button"
                            className="task-card"
                            aria-label={`Open ${task.name} (${task.id})`}
                            draggable={Boolean(draggable)}
                            onDragStart={(event) => {
                              event.dataTransfer.setData('text/plain', task.id);
                              event.dataTransfer.effectAllowed = 'move';
                              setDragged(task);
                            }}
                            onDragEnd={clearDrag}
                            onClick={() => edit(task)}
                          >
                            {showProject && project && (
                              <span className="task-card-project">
                                <Icon name="folder" size={13} />
                                <span>{project.name}</span>
                              </span>
                            )}
                            <span className="task-card-heading">
                              <strong className="task-card-title">{task.name}</strong>
                              <Icon name="chevron" size={15} />
                            </span>
                            <span className="task-card-meta">
                              <Chip value={task.priority} />
                              <span className="task-card-date">
                                <Icon name="calendar" size={13} /> {prettyDate(task.date)}
                              </span>
                            </span>
                            <span className="task-card-footer">
                              <span className="task-card-id"><Icon name="list" size={14} /> {task.id}</span>
                              <span className="task-card-owner" title={task.owner || 'Unassigned'}>
                                <span className="task-card-avatar" aria-hidden="true">{initials || '–'}</span>
                                <span>{task.owner || 'Unassigned'}</span>
                              </span>
                            </span>
                            {status === 'Blocked' && task.notes && (
                              <span className="task-card-blocker">
                                <Icon name="warning" size={14} />
                                <span>{task.notes}</span>
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="task-lane-empty">No tasks</p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
