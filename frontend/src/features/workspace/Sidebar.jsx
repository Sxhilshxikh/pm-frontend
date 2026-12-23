import Icon from '../../components/Icon.jsx';
import { modules, teamLabel } from '../records/projectModules.js';
import { dashboard, rolesPage, rolesTitle, timeFinanceModules } from './navigation.js';

const groups = [
  ['DELIVERY', ['projects', 'milestones', 'resources', 'tasks']],
  ['TIME & FINANCE', timeFinanceModules],
];

export default function Sidebar({
  page,
  open,
  compact,
  navigate,
  availableModules,
  user,
  signingOut,
  onSignOut,
}) {
  return (
    <aside className={'sidebar' + (open ? ' open' : '')} id="workspace-navigation" inert={!open}>
      <a
        className="brand"
        href="#overview"
        aria-label="Amnikon Projects dashboard"
        onClick={() => navigate(dashboard)}
      >
        <span className="brand-icon">
          <Icon name="logo" size={24} />
        </span>
        <span className="brand-label">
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
            aria-label="Dashboard"
            title={compact ? 'Dashboard' : undefined}
            onClick={() => navigate(dashboard)}
          >
            <Icon name="grid" />
            <span>Dashboard</span>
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
                  aria-label={modules[key].name}
                  title={compact ? modules[key].name : undefined}
                  onClick={() => navigate(key)}
                >
                  <Icon name={modules[key].icon} />
                  <span>{modules[key].name}</span>
                </a>
              ))}
            </div>
          ))}
        {user.role === 'Administrator' && (
          <div className="nav-group">
            <div className="nav-heading">ADMINISTRATION</div>
            <a
              href="#roles"
              aria-current={page === rolesPage ? 'page' : undefined}
              aria-label={rolesTitle}
              title={compact ? rolesTitle : undefined}
              onClick={() => navigate(rolesPage)}
            >
              <Icon name="shield" /> <span>{rolesTitle}</span>
            </a>
          </div>
        )}
      </nav>
      <div className="workspace-footer">
        <p>{teamLabel(user.team) || 'All teams'}</p>
        <button
          className="sign-out"
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          aria-label={signingOut ? 'Signing out…' : 'Sign out'}
          title={compact ? 'Sign out' : undefined}
        >
          <Icon name="logout" size={17} /> <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
        </button>
      </div>
    </aside>
  );
}
