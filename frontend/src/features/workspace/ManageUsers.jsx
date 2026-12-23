import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Button } from '../../components/controls.jsx';
import { request } from '../../services/api.js';
import { teams, teamLabel } from '../records/projectModules.js';
import TablePagination, { useTablePagination } from '../../components/TablePagination.jsx';

const roles = { Member: 'Team member', ProjectLead: 'Project lead', ProjectManager: 'Project manager', Finance: 'Finance', Administrator: 'Administrator' };

export default function ManageUsers({ users, onCreated, onClose, onSignedOut }) {
  const dialog = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const pagination = useTablePagination(users, 'manage-users');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function createUser(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setPending(true);
    setError('');
    setNotice('');
    try {
      const user = await request('/users', { method: 'POST', body: fields });
      onCreated(user);
      form.reset();
      setNotice(`Account created for ${user.email}.`);
    } catch (failure) {
      if (failure.status === 401) onSignedOut();
      else setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      closedby={pending ? 'closerequest' : 'any'}
      aria-labelledby="manage-users-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
    >
      <div className="editor-head">
        <span className="editor-icon"><Icon name="users" size={21} /></span>
        <h2 id="manage-users-title">Manage users</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Close"
          disabled={pending}
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <form onSubmit={createUser}>
        <fieldset className="form-grid" disabled={pending}>
          <label>
            User name
            <input name="name" maxLength={100} required />
          </label>
          <label>
            Email
            <input name="email" type="email" maxLength={254} required />
          </label>
          <label>
            <span id="new-user-role">Role</span>
            <select name="role" aria-labelledby="new-user-role" defaultValue="Member">
              {Object.entries(roles).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span id="new-user-team">Team</span>
            <select name="team" aria-labelledby="new-user-team" defaultValue="" required>
              <option value="" disabled>
                Select a team
              </option>
              {teams.map((team) => (
                <option key={team} value={team}>{teamLabel(team)}</option>
              ))}
            </select>
          </label>
          <label className="span-2">
            <span id="new-user-password">Password</span>
            <input
              name="password"
              aria-labelledby="new-user-password"
              aria-describedby="new-user-password-hint"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={256}
              required
            />
            <small id="new-user-password-hint">Use at least 12 characters.</small>
          </label>
        </fieldset>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="users-notice" role="status">
            {notice}
          </p>
        )}
        <div className="editor-foot">
          <Button type="submit" kind="primary" disabled={pending}>
            {pending ? 'Adding user…' : 'Add user'}
          </Button>
        </div>
      </form>
      <div className="table-wrap users-table">
        <table>
          <caption>Existing users</caption>
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Role</th>
              <th scope="col">Team</th>
            </tr>
          </thead>
          <tbody>
            {pagination.rows.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </td>
                <td>{roles[user.role] || user.role}</td>
                <td>{teamLabel(user.team) || 'All teams'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <TablePagination pagination={pagination} />
      </div>
    </dialog>
  );
}
