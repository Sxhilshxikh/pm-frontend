import Icon from '../../components/Icon.jsx';
import { modules } from '../records/projectModules.js';
import { dashboard } from './navigation.js';

const groups = [
  ['DELIVERY', ['projects', 'milestones', 'resources', 'tasks']],
  ['TIME & FINANCE', ['time', 'costs', 'billing', 'close']],
];

export default function Sidebar({ page, open, navigate, availableModules, user }) {
  return (
    <aside className={'sidebar' + (open ? ' open' : '')}>
      <a className="brand" href="#overview" onClick={() => navigate(dashboard)}>
        <span className="brand-icon">
          <Icon name="logo" size={24} />
        </span>
        <span>
          <strong>Projects</strong>
          <small>AMNIKON TECHNOLOGIES</small>
        </span>
      </a>
      <nav aria-label="Workspace">
        <div className="nav-group">
          <div className="nav-heading">WORKSPACE</div>
          <a
            href="#overview"
            aria-current={page === dashboard ? 'page' : undefined}
            onClick={() => navigate(dashboard)}
          >
            <Icon name="grid" />
            <span>Overview</span>
          </a>
        </div>
        {groups
          .map(([title, keys]) => [title, keys.filter((key) => availableModules.includes(key))])
          .filter(([, keys]) => keys.length)
          .map(([title, keys]) => (
            <div className="nav-group" key={title}>
              <div className="nav-heading">{title}</div>
              {keys.map((key) => (
                <a
                  key={key}
                  href={'#' + key}
                  aria-current={page === key ? 'page' : undefined}
                  onClick={() => navigate(key)}
                >
                  <Icon name={modules[key].icon} />
                  <span>{modules[key].name}</span>
                </a>
              ))}
            </div>
          ))}
      </nav>
      <div className="workspace-footer">
        <span className="workspace-indicator" />
        <div>
          <strong>Amnikon workspace</strong>
          <small>{user.team || 'All teams'}</small>
        </div>
      </div>
    </aside>
  );
}
