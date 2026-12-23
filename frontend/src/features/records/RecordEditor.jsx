import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Button } from '../../components/controls.jsx';
import { modules, teamLabel } from './projectModules.js';
import ProjectMembers from './ProjectMembers.jsx';

export default function RecordEditor({ editor, data, billingTimeOptions, users, user, writable, save, cancel }) {
  const { key, row } = editor;
  const spec = modules[key];
  const member = user.role === 'Member';
  const outsideTeam = (project) => user.role !== 'Administrator' && user.team && project && project.team !== user.team;
  const originalProject = key === 'projects' ? row : data.projects.find((project) => project.id === (row?.projectId ?? editor.projectId));
  const crossTeamRecord = outsideTeam(originalProject);
  const directoryOwner = ['tasks', 'time'].includes(key);
  const teamScoped = user.role !== 'Administrator' && Boolean(user.team);
  const [values, setValues] = useState(
    row ? { ...row, status: editor.status ?? row.status,
      ...(key === 'projects' ? { estimatedEndDate: row.estimatedEndDate ?? row.date } : {}),
    } : {
      ...(editor.projectId ? { projectId: editor.projectId } : {}),
      ...Object.fromEntries(spec.fields.filter((f) => f.choices && !(key === 'milestones' && f.key === 'name')).map((f) => [f.key, f.choices[0]])),
      ...(key === 'projects' && teamScoped ? { team: user.team } : {}),
      ...(key === 'time' && (member || crossTeamRecord) ? { owner: user.name, ownerUserId: user.id } : {}),
    },
  );
  const [unlinkedOwner, setUnlinkedOwner] = useState(Boolean(row?.owner && !row?.ownerUserId));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);
  const currentProject = data.projects.find((project) => project.id === values.projectId);
  const ownTime = key === 'time' && (member || outsideTeam(currentProject));
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const locked =
    !writable ||
    row?.status === 'Closed' ||
    (row && data.projects.some((p) => p.id === row.projectId && p.status === 'Closed')) ||
    ((member || crossTeamRecord) && ['tasks', 'time'].includes(key) && row && row.ownerUserId !== user.id) ||
    (crossTeamRecord && row && !['tasks', 'time'].includes(key) && (key !== 'projects' || row.ownerUserId !== user.id)) ||
    (ownTime && row?.status === 'Approved');
  function update(field, value) {
    setError('');
    const nextProject = field === 'projectId' ? data.projects.find((project) => project.id === value) : null;
    const assignOwnTime = key === 'time' && (member || outsideTeam(nextProject));
    if (field === 'projectId' && directoryOwner) setUnlinkedOwner(false);
    setValues((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'projectId'
        ? {
            dependency: '',
            timeId: '',
            ...(directoryOwner ? {
              owner: assignOwnTime ? user.name : '',
              ownerUserId: assignOwnTime ? user.id : '',
            } : {}),
            ...(key === 'resources' ? { name: '', ownerUserId: '' } : {}),
          }
        : {}),
    }));
  }
  async function submit(event) {
    event.preventDefault();
    if (locked || saving) return;
    const next = row ? { version: row.version } : {};
    for (const field of spec.fields) {
      if (field.kind === 'project-members') {
        next.memberIds = values.memberIds ?? [];
        continue;
      }
      const value = values[field.key];
      if (value === undefined || (field.kind === 'client' && values.type !== 'Client') ||
        (key === 'milestones' && field.key === 'startDate' && row && !row.startDate && !value)) continue;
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
      ((member || crossTeamRecord) && key === 'tasks' && !['status', 'notes'].includes(f.key)) ||
      (ownTime && f.key === 'owner');
    const common = {
      id: f.key,
      'aria-labelledby': f.key + '-label',
      value,
      disabled,
      onChange: (e) => update(f.key, e.target.value),
    };
    if (f.kind === 'client' && values.type !== 'Client') return null;
    if (f.kind === 'project-members')
      return <ProjectMembers key={f.key} people={users} leadId={values.ownerUserId}
        selected={values.memberIds ?? []} onChange={(selected) => update('memberIds', selected)} />;
    const mandatory = key === 'milestones' && f.key === 'startDate' && row && !row.startDate
      ? false : f.kind === 'textarea'
      ? (f.key === 'scope' && values.status !== 'Draft') ||
        (key === 'close' && values.status === 'Closed') ||
        (key === 'tasks' && values.status === 'Blocked')
      : f.kind !== 'dependency';
    let element;
    if (f.kind === 'textarea')
      element = (
        <textarea
          {...common}
          rows={3}
          required={mandatory}
        />
      );
    else if (f.kind === 'project-lead') {
      const selected = values.ownerUserId || (row?.owner ? 'previous-lead' : '');
      element = (
        <select {...common} value={selected} required onChange={(event) => {
          const lead = users.find((person) => person.id === event.target.value);
          setValues((previous) => ({
            ...previous,
            owner: lead?.name ?? (event.target.value === 'previous-lead' ? row.owner : ''),
            ownerUserId: lead?.id ?? '',
            memberIds: (previous.memberIds ?? []).filter((id) => id !== lead?.id),
          }));
          setError('');
        }}>
          <option value="">Select a project lead</option>
          {row?.owner && !row.ownerUserId && <option value="previous-lead">{row.owner} (current lead)</option>}
          {selected !== 'previous-lead' && selected && !users.some((person) => person.id === selected) && (
            <option value={selected}>{values.owner}</option>
          )}
          {users.map((person) => <option key={person.id} value={person.id}>
            {person.name} — {teamLabel(person.team) || 'All teams'}
          </option>)}
        </select>
      );
    } else if (f.kind === 'allocation-member') {
      const directory = currentProject ? users.filter((account) =>
        account.team === currentProject.team || account.id === currentProject.ownerUserId ||
        currentProject.memberIds?.includes(account.id) || account.id === user.id
      ) : [];
      const legacy = row?.name && !row.ownerUserId;
      const selected = values.ownerUserId || (legacy && values.name === row.name ? 'existing-name' : '');
      element = (
        <select {...common} value={selected} required disabled={disabled || !currentProject} onChange={(event) => {
          const person = directory.find((account) => account.id === event.target.value);
          setValues((previous) => ({
            ...previous,
            name: person?.name ?? (event.target.value === 'existing-name' ? row.name : ''),
            ownerUserId: person?.id ?? '',
          }));
          setError('');
        }}>
          <option value="">{currentProject ? 'Select a team member' : 'Choose a project first'}</option>
          {legacy && <option value="existing-name">{row.name} (current)</option>}
          {values.ownerUserId && !directory.some((account) => account.id === selected) &&
            <option value={selected}>{values.name}</option>}
          {directory.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
        </select>
      );
    } else if (f.kind === 'allocation-role') {
      const roles = [...new Set(['Project lead', 'Developer', 'Tester / QA', 'Business analyst',
        'Designer', 'Engineer', 'DevOps', 'Support', 'Other',
        ...(data.resources ?? []).map((allocation) => allocation.role).filter(Boolean),
        ...(value ? [value] : [])])];
      element = (
        <select {...common} required>
          <option value="">Select a role</option>
          {roles.map((role) => <option key={role} value={role}>{role}</option>)}
        </select>
      );
    } else if (f.key === 'owner' && directoryOwner) {
      const directory = users.filter((account) => account.team === currentProject?.team ||
        account.id === currentProject?.ownerUserId || currentProject?.memberIds?.includes(account.id) ||
        (ownTime && account.id === user.id));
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
        options = billingTimeOptions.filter(
          (t) =>
            t.projectId === values.projectId &&
            !data.billing.some((b) => b.timeId === t.id && b.id !== row?.id),
        );
      if (f.key === 'team' && teamScoped && !row)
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
              {f.key === 'team' ? teamLabel(o.name) : o.name}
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
          min={numeric ? 0 : (f.key === 'estimatedEndDate' || key === 'milestones' && f.key === 'date') ? values.startDate : undefined}
          step={numeric ? (f.kind === 'money' ? '.01' : 'any') : undefined}
          maxLength={numeric ? undefined : 180}
        />
      );
    }
    return (
      <label className={f.kind === 'textarea' ? 'span-2' : ''} key={f.key}>
        <span id={f.key + '-label'}>{f.label}{mandatory && <span className="required-mark" aria-hidden="true"> *</span>}</span>
        {element}
      </label>
    );
  }
  return (
    <dialog
      ref={dialog}
      closedby={saving ? 'closerequest' : 'any'}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) cancel();
      }}
      aria-labelledby="editor-title"
    >
      <form onSubmit={submit}>
        <div className="editor-head">
          <span className="editor-icon"><Icon name={spec.icon} size={21} /></span>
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
          {key === 'resources' && currentProject && (
            <div className="allocation-preview span-2">
              <strong>Project lead: {currentProject.owner || 'Not assigned'}</strong>
              <small>The work role below describes this member's weekly assignment, not who leads the project.</small>
            </div>
          )}
          {spec.fields.map(control)}
          {key === 'milestones' && (
            <div className="allocation-preview span-2">
              <strong>Automatic milestone status</strong>
              <small>Before start: Planned. Start through due date: In progress. After due date: At risk. Mark Complete only when work is finished. Existing milestones without a start date keep their saved status.</small>
            </div>
          )}
          {key === 'resources' && (
            <div className="allocation-preview span-2" aria-live="polite">
              <strong>Weekly allocation summary</strong>
              {values.planned !== undefined && values.planned !== '' &&
               values.capacity !== undefined && values.capacity !== '' &&
               Number(values.planned) >= 0 && Number(values.capacity) >= 0 ? (
                <>
                  <div className="allocation-preview-counts">
                    <span>{Number(values.planned)}h allocated</span>
                    <span>{Number(values.capacity)}h available</span>
                  </div>
                  <progress aria-label="Hours allocated against available hours"
                    value={Math.min(Number(values.planned), Number(values.capacity))}
                    max={Math.max(Number(values.capacity), 1)} />
                  <p className={Number(values.planned) > Number(values.capacity) ? 'allocation-over' : ''}>
                    {Number(values.planned) > Number(values.capacity)
                      ? Number(values.planned) - Number(values.capacity) + 'h over available capacity'
                      : Number(values.capacity) - Number(values.planned) + 'h remaining for this allocation'}
                  </p>
                  <small>Compare other assignments separately for the same week.</small>
                </>
              ) : <p>Enter allocated project hours and total available hours for the selected week.</p>}
            </div>
          )}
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
