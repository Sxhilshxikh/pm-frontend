import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Button } from '../../components/controls.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import Overview from '../overview/Overview.jsx';
import ModulePage from '../records/ModulePage.jsx';
import RecordEditor from '../records/RecordEditor.jsx';
import { modules } from '../records/projectModules.js';
import { request } from '../../services/api.js';
import Sidebar from './Sidebar.jsx';
import { dashboard, pageFromHash } from './navigation.js';

const financeModules = ['costs', 'billing', 'close'];

const emptyFilters = { status: '', project: '', team: '', type: '', health: '' };
export default function Workspace({ user, initialWorkspace }) {
  const [requestedPage, setPage] = useState(pageFromHash);
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [editor, setEditor] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState('');
  const search = useRef(null);
  const { data, users, canRead, canWrite } = workspace;
  const availableModules =
    canRead ??
    Object.keys(modules).filter((key) => user.role !== 'Member' || !financeModules.includes(key));
  const page = availableModules.includes(requestedPage) ? requestedPage : dashboard;

  function resetPage(key, status = '', health = '', more = {}) {
    setPage(key);
    setQuery('');
    setFilters({ ...emptyFilters, status, health, ...more });
    setMobileNav(false);
  }
  function navigate(key, status = '', health = '', more = {}) {
    if (pageFromHash() !== key) history.pushState(null, '', '#' + key);
    resetPage(key, status, health, more);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const update = () => resetPage(pageFromHash());
    const shortcut = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    addEventListener('hashchange', update);
    addEventListener('keydown', shortcut);
    return () => {
      removeEventListener('hashchange', update);
      removeEventListener('keydown', shortcut);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4200);
    return () => clearTimeout(timer);
  }, [notice]);
  function edit(key, row = null) {
    setEditor({ key, row, projectId: page === key ? filters.project : '' });
  }
  async function save(key, row, id) {
    let saved;
    try {
      saved = await request('/records/' + key + (id ? '/' + encodeURIComponent(id) : ''), {
        method: id ? 'PUT' : 'POST',
        body: row,
      });
    } catch (error) {
      if (error.status === 409 && error.message.startsWith('This record changed.')) {
        try {
          setWorkspace(await request('/workspace'));
        } catch {
          /* Keep the original conflict message if refresh fails. */
        }
      }
      throw error;
    }
    try {
      setWorkspace(await request('/workspace'));
      setNotice('Saved successfully.');
    } catch (error) {
      setWorkspace((current) => ({
        ...current,
        data: {
          ...current.data,
          [key]: id
            ? current.data[key].map((item) => (item.id === id ? saved : item))
            : [saved, ...current.data[key]],
        },
      }));
      setNotice('Saved. Refresh the page to see the latest workspace data.');
    }
    setEditor(null);
  }
  const overview = page === dashboard;
  const spec = modules[page];
  const currentModule = overview ? 'projects' : page;
  const mayCreate =
    canWrite.includes(currentModule) && !(user.role === 'Member' && currentModule === 'tasks');
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  return (
    <div className="app">
      <Sidebar
        page={page}
        open={mobileNav}
        navigate={navigate}
        availableModules={availableModules}
        user={user}
      />
      {mobileNav && (
        <button
          type="button"
          className="backdrop"
          onClick={() => setMobileNav(false)}
          aria-label="Close menu"
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-toggle"
              aria-label="Open menu"
              aria-expanded={mobileNav}
              onClick={() => setMobileNav(!mobileNav)}
            >
              <Icon name="menu" />
            </button>
            <span className="workspace-label">
              <i />
              Project Workspace
            </span>
            <span className="breadcrumb-divider">/</span>
            <strong>{overview ? 'Overview' : spec.name}</strong>
          </div>
          <div className="top-actions">
            <label className="search">
              <Icon name="search" size={17} />
              <span className="sr-only">Search this view</span>
              <input
                ref={search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search this view"
              />
              {query ? (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <Icon name="close" size={14} />
                </button>
              ) : (
                <kbd>Ctrl K</kbd>
              )}
            </label>
            <ThemeToggle />
            <div className="profile">
              <span className="avatar" aria-hidden="true">
                {initials}
              </span>
              <div>
                <strong>{user.name}</strong>
                <small>This computer</small>
              </div>
            </div>
          </div>
        </header>
        <main>
          <div className="page-head">
            <div>
              {overview && <p className="page-eyebrow">My workspace / Projects</p>}
              {!overview && (
                <button className="back-link" onClick={() => navigate(dashboard)}>
                  ‹ Overview
                </button>
              )}
              <h1>{overview ? 'Project overview' : spec.name}</h1>
              <p>
                {overview
                  ? 'Track delivery, effort, and billing across Amnikon’s internal and client projects.'
                  : spec.description}
              </p>
            </div>
            {mayCreate && (
              <Button kind="primary" icon="plus" onClick={() => edit(currentModule)}>
                {overview ? 'New project' : spec.action}
              </Button>
            )}
          </div>
          {overview ? (
            <Overview
              data={data}
              query={query}
              edit={edit}
              navigate={navigate}
              availableModules={availableModules}
              user={user}
            />
          ) : (
            <ModulePage
              page={page}
              data={data}
              query={query}
              edit={edit}
              filters={filters}
              setFilters={setFilters}
            />
          )}
        </main>
      </div>
      {editor && (
        <RecordEditor
          editor={editor}
          data={data}
          users={users}
          user={user}
          writable={canWrite.includes(editor.key)}
          save={save}
          cancel={() => setEditor(null)}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          <Icon name="circle" size={19} />
          {notice}
        </div>
      )}
    </div>
  );
}
