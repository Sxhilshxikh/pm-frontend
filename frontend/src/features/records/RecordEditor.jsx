import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Button } from '../../components/controls.jsx';
import { modules } from './projectModules.js';

export default function RecordEditor({ editor, data, users, user, writable, save, cancel }) {
  const { key, row } = editor;
  const spec = modules[key];
  const member = user.role === 'Member';
  const ownTime = member && key === 'time';
  const directoryOwner = ['tasks', 'time'].includes(key);
  const [values, setValues] = useState(
    row || {
      ...(editor.projectId ? { projectId: editor.projectId } : {}),
      ...Object.fromEntries(spec.fields.filter((f) => f.choices).map((f) => [f.key, f.choices[0]])),
      ...(key === 'projects' && user.role === 'ProjectLead' ? { team: user.team } : {}),
      ...(ownTime ? { owner: user.name, ownerUserId: user.id } : {}),
    },
  );
  const [unlinkedOwner, setUnlinkedOwner] = useState(Boolean(row?.owner && !row?.ownerUserId));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const locked =
    !writable ||
    row?.status === 'Closed' ||
    (row && data.projects.some((p) => p.id === row.projectId && p.status === 'Closed')) ||
    (member && row && row.ownerUserId !== user.id) ||
    (ownTime && row?.status === 'Approved');
  function update(field, value) {
    setError('');
    if (field === 'projectId' && directoryOwner && !ownTime) setUnlinkedOwner(false);
    setValues((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'projectId'
        ? {
            dependency: '',
            timeId: '',
            ...(directoryOwner && !ownTime ? { owner: '', ownerUserId: '' } : {}),
          }
        : {}),
    }));
  }
  async function submit(event) {
    event.preventDefault();
    if (locked || saving) return;
    const next = row ? { version: row.version } : {};
    for (const field of spec.fields) {
      const value = values[field.key];
      if (value === undefined || (field.kind === 'client' && values.type !== 'Client')) continue;
      next[field.key] = ['number', 'money'].includes(field.kind)
        ? Number(value)
        : String(value).trim();
    }
    if (values.ownerUserId) next.ownerUserId = values.ownerUserId;
    setSaving(true);
    setError('');
    try {
      await save(key, next, row?.id);
    } catch (error) {
      setError(error.message);
      setSaving(false);
    }
  }
  function control(f) {
    const closing = key === 'close' && values.status === 'Closed' && f.key === 'owner';
    const value = closing ? user.name : (values[f.key] ?? '');
    const fixedProjectDetails =
      row &&
      key === 'projects' &&
      (f.key === 'team' ||
        (['Active', 'On hold'].includes(row.status) && ['type', 'client'].includes(f.key)));
    const fixedTimeDetails =
      row &&
      key === 'time' &&
      ['Submitted', 'Approved'].includes(row.status) &&
      !['status', 'notes'].includes(f.key);
    const fixedBillingDetails =
      row &&
      key === 'billing' &&
      row.status !== 'Draft' &&
      ['timeId', 'rate', 'date'].includes(f.key);
    const disabled =
      closing ||
      fixedProjectDetails ||
      fixedTimeDetails ||
      fixedBillingDetails ||
      (row && f.kind === 'project') ||
      (member && key === 'tasks' && !['status', 'notes'].includes(f.key)) ||
      (ownTime && f.key === 'owner');
    const common = {
      id: f.key,
      'aria-labelledby': f.key + '-label',
      value,
      disabled,
      onChange: (e) => update(f.key, e.target.value),
    };
    if (f.kind === 'client' && values.type !== 'Client') return null;
    const mandatory = !['textarea', 'dependency'].includes(f.kind);
    let element;
    if (f.kind === 'textarea')
      element = (
        <textarea
          {...common}
          rows={3}
          required={
            (f.key === 'scope' && values.status !== 'Draft') ||
            (key === 'close' && values.status === 'Closed')
          }
        />
      );
    else if (f.key === 'owner' && directoryOwner) {
      const project = data.projects.find((p) => p.id === values.projectId);
      const directory = users.filter((account) => account.team === project?.team);
      const selected = values.ownerUserId || (unlinkedOwner ? 'unlinked-owner' : '');
      element = (
        <>
          <select
            {...common}
            value={selected}
            required
            onChange={(e) => {
              const person = directory.find((account) => account.id === e.target.value);
              setUnlinkedOwner(e.target.value === 'unlinked-owner');
              if (person)
                setValues((previous) => ({
                  ...previous,
                  owner: person.name,
                  ownerUserId: person.id,
                }));
              else setValues((previous) => ({ ...previous, owner: '', ownerUserId: '' }));
              setError('');
            }}
          >
            <option value="">Select a team member</option>
            {values.ownerUserId && !directory.some((account) => account.id === selected) && (
              <option value={selected}>{value || selected}</option>
            )}
            {directory.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
            {!member && <option value="unlinked-owner">Enter a name</option>}
          </select>
          {unlinkedOwner && (
            <input
              aria-label={f.label + ' name'}
              value={value}
              onChange={(e) => update('owner', e.target.value)}
              required
              maxLength={180}
            />
          )}
        </>
      );
    } else if (f.choices || ['project', 'dependency', 'time'].includes(f.kind)) {
      let options = f.choices?.map((value) => ({ id: value, name: value }));
      if (f.kind === 'project')
        options = data.projects.filter(
          (p) =>
            (p.status !== 'Closed' || p.id === row?.projectId) &&
            (key !== 'billing' || p.type === 'Client'),
        );
      if (f.kind === 'dependency')
        options = data.tasks.filter((t) => t.id !== row?.id && t.projectId === values.projectId);
      if (f.kind === 'time')
        options = data.time.filter(
          (t) =>
            t.projectId === values.projectId &&
            t.billable === 'Yes' &&
            t.status === 'Approved' &&
            !data.billing.some((b) => b.timeId === t.id && b.id !== row?.id),
        );
      if (f.key === 'team' && user.role === 'ProjectLead')
        options = options.filter((team) => team.id === user.team);
      if (value && !options.some((o) => o.id === value))
        options = [...options, { id: value, name: value }];
      element = (
        <select {...common} required={mandatory}>
          <option value="">
            {f.kind === 'dependency' ? 'No dependency' : 'Select ' + f.label.toLowerCase()}
          </option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      );
    } else {
      const numeric = ['number', 'money'].includes(f.kind);
      element = (
        <input
          {...common}
          required={mandatory}
          type={numeric ? 'number' : f.kind === 'date' ? 'date' : 'text'}
          min={numeric ? 0 : undefined}
          step={numeric ? (f.kind === 'money' ? '.01' : 'any') : undefined}
          maxLength={numeric ? undefined : 180}
        />
      );
    }
    return (
      <label className={f.kind === 'textarea' ? 'span-2' : ''} key={f.key}>
        <span id={f.key + '-label'}>{f.label}</span>
        {element}
      </label>
    );
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) cancel();
      }}
      aria-labelledby="editor-title"
    >
      <form onSubmit={submit}>
        <div className="editor-head">
          <div>
            <h2 id="editor-title">
              {row ? (locked ? 'View ' : 'Edit ') + spec.record : spec.action}
            </h2>
            {row && <p>{row.id}</p>}
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={cancel}
            disabled={saving}
          >
            <Icon name="close" />
          </button>
        </div>
        <fieldset className="form-grid" disabled={locked || saving}>
          {spec.fields.map(control)}
        </fieldset>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="editor-foot">
          <Button onClick={cancel} disabled={saving}>
            {locked ? 'Close' : 'Cancel'}
          </Button>
          {!locked && (
            <Button type="submit" kind="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save ' + spec.record}
            </Button>
          )}
        </div>
      </form>
    </dialog>
  );
}
