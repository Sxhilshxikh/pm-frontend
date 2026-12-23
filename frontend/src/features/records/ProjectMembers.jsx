import { useState } from 'react';
import { teamLabel } from './projectModules.js';

export default function ProjectMembers({ people, leadId, selected, onChange }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const candidates = people.filter((person) => person.id !== leadId);
  const visible = candidates.filter((person) =>
    [person.name, person.team, teamLabel(person.team)].some((value) => value?.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <section className="span-2 project-members" aria-labelledby="project-members-label"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          setOpen(false);
        }
      }}>
      <strong id="project-members-label">Project members <small>Optional</small></strong>
      <p>Add people from any team. The project lead is included automatically.</p>
      <label className="sr-only" htmlFor="project-member-search">Search people by name or team</label>
      <input id="project-member-search" type="search" value={query}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        placeholder="Search by name or team" aria-controls={open ? 'project-member-results' : undefined} />
      {open && <div id="project-member-results" className="project-member-list" role="group" aria-label="Available project members">
        {visible.map((person) => (
          <label key={person.id}>
            <input type="checkbox" checked={selected.includes(person.id)} onChange={(event) =>
              onChange(event.target.checked ? [...selected, person.id] : selected.filter((id) => id !== person.id))
            } />
            <span>{person.name} <small>{teamLabel(person.team) || 'All teams'}</small></span>
          </label>
        ))}
        {!visible.length && <p>No matching people.</p>}
      </div>}
      {selected.length > 0 && (
        <p aria-live="polite">
          Selected ({selected.length}) · {candidates.filter((person) => selected.includes(person.id)).map((person) => person.name).join(', ')}
        </p>
      )}
    </section>
  );
}
