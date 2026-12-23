import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Button } from '../../components/controls.jsx';
import { request } from '../../services/api.js';
import { modules, teamLabel } from '../records/projectModules.js';

export default function ModuleAccessEditor({ user, roleName, onClose, onSaved, onSignedOut }) {
  const dialog = useRef(null);
  const [access, setAccess] = useState(null);
  const [grants, setGrants] = useState({});
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const path = `/users/${encodeURIComponent(user.id)}/module-access`;
  const saving = status === 'saving';
  const changed = access && Object.keys(modules).some((key) => access.grants[key] !== grants[key]);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    request(path, { signal: controller.signal }).then(
      (result) => {
        if (controller.signal.aborted) return;
        setAccess(result);
        setGrants(result.grants);
        setStatus('ready');
      },
      (failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) onSignedOut();
        else {
          setError(failure.message);
          setStatus('failed');
        }
      },
    );
    return () => controller.abort();
  }, [path, onSignedOut]);

  function update(key, value) {
    const next = { ...grants };
    if (value) next[key] = value;
    else delete next[key];
    setGrants(next);
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    if (!changed || saving) return;
    setError('');
    setStatus('saving');
    try {
      await request(path, { method: 'PUT', body: { revision: access.revision, grants } });
      onSaved(user);
    } catch (failure) {
      if (failure.status === 401) onSignedOut();
      else {
        setError(failure.message);
        setStatus('ready');
      }
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="module-access-title"
      closedby={saving ? 'closerequest' : 'any'}
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <form onSubmit={save}>
        <div className="editor-head">
          <span className="editor-icon"><Icon name="shield" size={21} /></span>
          <div>
            <h2 id="module-access-title">Module access</h2>
            <p>{user.name} · {roleName} · {teamLabel(user.team) || 'All teams'}</p>
          </div>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose} disabled={saving}>
            <Icon name="close" />
          </button>
        </div>
        {access && (
          <fieldset className="form-grid module-access-grid" disabled={saving}>
            <legend className="sr-only">Extra module access</legend>
            <p className="span-2">Extra access applies only to this user. Their role, team and approval permissions stay the same.</p>
            {Object.entries(modules).map(([key, module]) => (
              <label key={key}>
                {module.name}
                <select value={grants[key] ?? ''} onChange={(event) => update(key, event.target.value)}>
                  <option value="">Use role permissions</option>
                  <option value="view">Allow viewing</option>
                  <option value="manage">Allow creating and editing</option>
                </select>
              </label>
            ))}
          </fieldset>
        )}
        {status === 'loading' && <p className="roles-state" role="status">Loading module access…</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="editor-foot">
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" kind="primary" disabled={!changed || saving}>
            {saving ? 'Saving…' : 'Save module access'}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
