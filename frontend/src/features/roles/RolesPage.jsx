import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import SummaryCard from '../../components/SummaryCard.jsx';
import { Button } from '../../components/controls.jsx';
import { modules, teams, teamLabel } from '../records/projectModules.js';
import { request } from '../../services/api.js';
import ModuleAccessEditor from './ModuleAccessEditor.jsx';
import TablePagination, { useTablePagination } from '../../components/TablePagination.jsx';
import '../../styles/roles.css';

const roles = {
  Administrator: {
    name: 'Administrator',
    tone: 'purple',
    icon: 'shield',
    description: 'Manages users and permissions across all teams.',
  },
  ProjectManager: {
    name: 'Project manager',
    tone: 'amber',
    icon: 'board',
    description: 'Manages delivery, approves projects, and reviews work for their assigned team. Billing is view-only.',
  },
  ProjectLead: {
    name: 'Project lead',
    tone: 'blue',
    icon: 'folder',
    description: 'Manages delivery for their team, reviews work, and closes projects.',
  },
  Member: {
    name: 'Team member',
    tone: 'slate',
    icon: 'users',
    description: 'Updates assigned tasks and records their own time.',
  },
  Finance: {
    name: 'Finance',
    tone: 'green',
    icon: 'receipt',
    description: 'Manages costs and billing for their team.',
  },
};

const actionNames = { view: 'View', create: 'Create', edit: 'Edit', approve: 'Approve' };

function PermissionSearch({ label, value, onChange }) {
  return (
    <label className="roles-search">
      <Icon name="search" size={16} />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={label} />
    </label>
  );
}

function RolePermissions({ policies, users, query, onPolicySaved, onSignedOut }) {
  const [selectedRole, setSelectedRole] = useState(policies[0].role);
  const [roleSearch, setRoleSearch] = useState('');
  const [moduleSearch, setModuleSearch] = useState('');
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const current = policies.find((policy) => policy.role === selectedRole);
  const selected = roles[selectedRole];
  const draft = drafts[selectedRole];
  const canEdit = (current.editable ?? current.assignable) && Boolean(current.defaults);
  const permissions = draft?.permissions ?? current.permissions;
  const visibleRoles = policies.filter(({ role }) =>
    roles[role].name.toLowerCase().includes(roleSearch.trim().toLowerCase()),
  );
  const visibleModules = Object.entries(modules).filter(([, module]) =>
    [moduleSearch, query].every((term) => module.name.toLowerCase().includes(term.trim().toLowerCase())),
  );

  function updatePermission(key, action, enabled) {
    const next = { ...permissions[key], [action]: enabled };
    if (action === 'view' && !enabled) Object.assign(next, { create: false, edit: false, approve: false });
    if (action === 'edit' && !enabled) next.approve = false;
    setDrafts({ ...drafts, [selectedRole]: {
      revision: draft?.revision ?? current.revision,
      permissions: { ...permissions, [key]: next },
    } });
    setMessage(null);
  }

  function discardDraft() {
    setDrafts((previous) => {
      const next = { ...previous };
      delete next[selectedRole];
      return next;
    });
    setMessage(null);
  }

  async function savePermissions() {
    if (!draft || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      const saved = await request(`/roles/${encodeURIComponent(selectedRole)}/permissions`, {
        method: 'PUT',
        body: draft,
      });
      await onPolicySaved(saved);
      discardDraft();
      setMessage({ text: `Permissions saved for ${selected.name}.` });
    } catch (failure) {
      if (failure.status === 401) onSignedOut();
      else setMessage({ error: true, text: failure.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="roles-split">
      <section className="panel roles-directory" aria-labelledby="roles-directory-title">
        <div className="roles-panel-header">
          <h2 id="roles-directory-title">Roles</h2>
          <PermissionSearch label="Search roles" value={roleSearch} onChange={setRoleSearch} />
        </div>
        <ul className="roles-list">
          {visibleRoles.map(({ role }) => {
            const { name, icon, tone } = roles[role];
            const count = users.filter((user) => user.role === role).length;
            return (
              <li key={role}>
                <button
                  type="button"
                  className="roles-list-item"
                  aria-pressed={role === selectedRole}
                  disabled={saving}
                  onClick={() => {
                    setSelectedRole(role);
                    setMessage(null);
                  }}
                >
                  <span className="roles-list-icon role-badge" data-tone={tone}><Icon name={icon} size={18} /></span>
                  <span className="roles-list-copy">
                    <strong>{name}</strong>
                    <small>{count} {count === 1 ? 'user' : 'users'}</small>
                  </span>
                  <Icon name="chevron" size={15} />
                </button>
              </li>
            );
          })}
        </ul>
        {visibleRoles.length === 0 && <p className="roles-empty">No roles match this search.</p>}
      </section>
      <section className="panel module-workspace roles-access" aria-labelledby="role-permissions-title">
        <div className="roles-panel-header">
          <div>
            <h2 id="role-permissions-title">Permissions for <span>{selected.name}</span></h2>
            <p>{selected.description}</p>
          </div>
          <PermissionSearch label="Search modules" value={moduleSearch} onChange={setModuleSearch} />
        </div>
        <div className="table-wrap roles-table-scroll" tabIndex={0} role="region" aria-label="Module permissions">
          <table className="permission-matrix">
            <thead>
              <tr>
                <th scope="col">Module</th>
                <th scope="col">Scope</th>
                <th scope="col">Access</th>
                <th scope="col">Actions allowed</th>
              </tr>
            </thead>
            <tbody>
              {visibleModules.map(([key, module]) => {
                const access = permissions?.[key] ?? {
                  view: current.canRead.includes(key), edit: current.canWrite.includes(key),
                };
                const allowed = access.view;
                const scope = selectedRole === 'Administrator' ? 'All teams' : 'Assigned team';
                const enabledCount = Object.keys(actionNames).filter((action) => access[action]).length;
                return (
                  <tr key={key}>
                    <th scope="row"><span><Icon name={module.icon} size={16} />{module.name}</span></th>
                    <td>{allowed ? scope : '—'}</td>
                    <td>
                      <span className={`permission ${allowed ? 'permission-write' : 'permission-none'}`}>
                        <Icon name={allowed ? 'check' : 'lock'} size={13} />
                        {allowed ? 'Enabled' : 'No access'}
                      </span>
                    </td>
                    <td>
                      <details className="module-permissions-detail">
                        <summary>Manage <span>{enabledCount}/{Object.keys(actionNames).length}</span><Icon name="down" size={13} /></summary>
                        <fieldset disabled={!canEdit || saving}>
                          <legend className="sr-only">{module.name} permissions</legend>
                          {Object.entries(actionNames).map(([action, label]) => (
                            <label key={action}>
                              <input
                                type="checkbox"
                                checked={Boolean(access[action])}
                                disabled={!current.defaults?.[key]?.[action] || (action !== 'view' && !access.view) ||
                                  (action === 'approve' && !access.edit)}
                                onChange={(event) => updatePermission(key, action, event.target.checked)}
                              />
                              {label}
                            </label>
                          ))}
                        </fieldset>
                      </details>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visibleModules.length === 0 && <div className="empty">No modules match this search.</div>}
        </div>
        <div className="roles-permissions-footer">
          {message ? (
            <p role={message.error ? 'alert' : 'status'} className={message.error ? 'roles-save-error' : ''}>{message.text}</p>
          ) : (
            <p>{draft ? 'Unsaved changes.' : 'Changes apply to all users with this role.'}</p>
          )}
          {canEdit && (
            <div>
              <Button disabled={!draft || saving} onClick={discardDraft}>Cancel</Button>
              <Button kind="primary" icon="check" disabled={!draft || saving} onClick={savePermissions}>
                {saving ? 'Saving…' : 'Save permissions'}
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function RoleEditor({ user, policies, onClose, onSaved, onSignedOut }) {
  const [role, setRole] = useState(user.role);
  const [team, setTeam] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const needsTeam = !user.team && role !== 'Administrator';

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pending || role === user.role) return;
    setPending(true);
    setError('');
    try {
      const updated = await request(`/users/${encodeURIComponent(user.id)}/role`, {
        method: 'PUT',
        body: { role, previousRole: user.role, team: needsTeam ? team : null },
      });
      await onSaved(updated);
      onClose();
    } catch (failure) {
      if (failure.status === 401) onSignedOut();
      else {
        setError(failure.message);
        setPending(false);
      }
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="edit-role-title"
      closedby={pending ? 'closerequest' : 'any'}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
    >
      <form onSubmit={submit}>
        <div className="editor-head">
          <span className="editor-icon"><Icon name="shield" size={21} /></span>
          <div>
            <h2 id="edit-role-title">Change role</h2>
            <p>{user.name} · {teamLabel(user.team) || 'All teams'}</p>
          </div>
          <button type="button" className="icon-button" aria-label="Close" disabled={pending} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <fieldset className="form-grid" disabled={pending}>
          <label className="span-2">
            <span id="edit-role-label">Role</span>
            <select
              aria-labelledby="edit-role-label"
              aria-describedby="edit-role-description"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              {policies.map((policy) => (
                <option key={policy.role} value={policy.role}>{roles[policy.role].name}</option>
              ))}
            </select>
            <small id="edit-role-description">{roles[role].description}</small>
          </label>
          {needsTeam && (
            <label className="span-2">
              Team
              <select value={team} onChange={(event) => setTeam(event.target.value)} required>
                <option value="" disabled>Choose a team</option>
                {teams.map((name) => <option key={name} value={name}>{teamLabel(name)}</option>)}
              </select>
            </label>
          )}
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="editor-foot">
          <Button onClick={onClose} disabled={pending}>Cancel</Button>
          <Button kind="primary" type="submit" disabled={pending || role === user.role}>
            {pending ? 'Saving…' : 'Save role'}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export default function RolesPage({ users, query, onRoleChanged, onModuleAccessSaved, onRolePermissionsSaved, onSignedOut }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});
  const [editing, setEditing] = useState(null);
  const [accessUser, setAccessUser] = useState(null);
  const [view, setView] = useState('roles');
  const [roleFilter, setRoleFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const terms = [query, userSearch].map((term) => term.trim().toLowerCase()).filter(Boolean);
  const visibleUsers = users.filter((user) => (!roleFilter || user.role === roleFilter) &&
    terms.every((term) => [user.name, user.email, roles[user.role]?.name, user.team]
      .some((value) => value?.toLowerCase().includes(term))),
  );
  const pagination = useTablePagination(visibleUsers, 'role-users');

  useEffect(() => {
    const controller = new AbortController();
    request('/roles', { signal: controller.signal }).then(
      (policies) => {
        if (!controller.signal.aborted) setResult({ policies });
      },
      (failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) onSignedOut();
        else setResult({ error: failure.message });
      },
    );
    return () => controller.abort();
  }, [attempt, onSignedOut]);

  if (result.error) {
    return (
      <section className="panel roles-state">
        <p role="alert">{result.error}</p>
        <Button onClick={() => {
          setResult({});
          setAttempt((current) => current + 1);
        }}>Try again</Button>
      </section>
    );
  }
  if (!result.policies) return <p className="panel roles-state" role="status">Loading permissions…</p>;

  const { policies } = result;
  const permissionCount = policies.reduce((count, policy) =>
    count + new Set([...policy.canRead, ...policy.canWrite]).size, 0);

  return (
    <>
      <div className="summary-grid roles-summary" role="group" aria-label="Permissions summary">
        <SummaryCard label="Total roles" count={policies.length} icon="shield" tone="blue" />
        <SummaryCard label="Total users" count={users.length} icon="users" tone="green" />
        <SummaryCard label="Permissions granted" count={permissionCount} icon="lock" tone="purple" />
      </div>
      <div className="roles-view-switch" role="group" aria-label="Permissions view">
        <button type="button" aria-pressed={view === 'roles'} onClick={() => setView('roles')}>
          <Icon name="shield" size={16} /> Role permissions
        </button>
        <button type="button" aria-pressed={view === 'users'} onClick={() => setView('users')}>
          <Icon name="users" size={16} /> User permissions
        </button>
      </div>
      <div hidden={view !== 'roles'}>
        <RolePermissions
          policies={policies}
          users={users}
          query={query}
          onSignedOut={onSignedOut}
          onPolicySaved={async (saved) => {
            setResult(({ policies: previous }) => ({
              policies: previous.map((policy) => policy.role === saved.role ? saved : policy),
            }));
            await onRolePermissionsSaved(saved.role);
          }}
        />
      </div>
      {view === 'users' && <section className="panel module-workspace roles-section">
        <div className="panel-head">
          <div>
            <h2>Role assignments</h2>
            <p>{roleFilter ? `Showing ${roles[roleFilter].name} accounts.` : 'Assign a role or grant extra access to individual modules.'}</p>
          </div>
          <div className="role-assignment-controls">
            <PermissionSearch label="Search users" value={userSearch} onChange={setUserSearch} />
            <label className="picker">
              <span className="sr-only">Filter by role</span>
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                <option value="">All roles</option>
                {policies.map(({ role }) => <option key={role} value={role}>{roles[role].name}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th scope="col">User</th><th scope="col">Team</th><th scope="col">Role</th><th scope="col">Actions</th></tr>
            </thead>
            <tbody>
              {pagination.rows.map((user) => {
                const role = roles[user.role] ?? { tone: 'slate', name: user.role };
                return (
                  <tr key={user.id}>
                    <td className="role-user"><strong>{user.name}</strong><small>{user.email}</small></td>
                    <td>{teamLabel(user.team) || 'All teams'}</td>
                    <td><span className="permission role-badge" data-tone={role.tone}>{role.name}</span></td>
                    <td>
                      <div className="role-user-actions">
                        <Button icon="edit" onClick={() => setEditing(user)}>Change role<span className="sr-only"> for {user.name}</span></Button>
                        <Button icon="shield" onClick={() => setAccessUser(user)}>
                          Module access<span className="sr-only"> for {user.name}</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visibleUsers.length === 0 && <div className="empty">No users match this view.</div>}
          <TablePagination pagination={pagination} />
        </div>
      </section>}
      {editing && (
        <RoleEditor
          user={editing}
          policies={policies}
          onSaved={onRoleChanged}
          onClose={() => setEditing(null)}
          onSignedOut={onSignedOut}
        />
      )}
      {accessUser && (
        <ModuleAccessEditor
          user={accessUser}
          roleName={roles[accessUser.role]?.name ?? accessUser.role}
          onClose={() => setAccessUser(null)}
          onSaved={(account) => {
            setAccessUser(null);
            onModuleAccessSaved(account);
          }}
          onSignedOut={onSignedOut}
        />
      )}
    </>
  );
}
