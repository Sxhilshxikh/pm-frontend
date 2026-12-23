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
import ManageUsers from './ManageUsers.jsx';
import RolesPage from '../roles/RolesPage.jsx';
import { dashboard, pageFromHash, rolesPage, rolesTitle, timeFinanceModules } from './navigation.js';
import '../../styles/workspace-polish.css';

const financeModules = ['costs', 'billing', 'close'];
const mobileBreakpoint = '(max-width: 760px)';

const emptyFilters = { status: '', project: '', team: '', type: '', health: '', milestone: '' };
export default function Workspace({ initialWorkspace, onSignedOut }) {
  const [requestedPage, setPage] = useState(pageFromHash);
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [editor, setEditor] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [isMobile, setIsMobile] = useState(() => matchMedia(mobileBreakpoint).matches);
  const [desktopNav, setDesktopNav] = useState(true);
  const [notice, setNotice] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [managingUsers, setManagingUsers] = useState(false);
  const search = useRef(null);
  const navToggle = useRef(null);
  const { user, data, users, canRead, canWrite, canCreate } = workspace;
  const availableModules =
    canRead ??
    Object.keys(modules).filter((key) => user.role !== 'Member' || !financeModules.includes(key));
  const moduleData = availableModules.includes('projects')
    ? data
    : { ...data, projects: workspace.projectOptions ?? [] };
  const mayManageAccess = user.role === 'Administrator';
  const page = availableModules.includes(requestedPage) || (mayManageAccess && requestedPage === rolesPage)
    ? requestedPage
    : dashboard;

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
    const breakpoint = matchMedia(mobileBreakpoint);
    function resize(event) {
      setIsMobile(event.matches);
      setMobileNav(false);
    }
    breakpoint.addEventListener('change', resize);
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
      breakpoint.removeEventListener('change', resize);
      removeEventListener('hashchange', update);
      removeEventListener('keydown', shortcut);
    };
  }, []);
  useEffect(() => {
    if (!isMobile || !mobileNav) return;
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setMobileNav(false);
        navToggle.current?.focus();
      }
    }
    addEventListener('keydown', closeOnEscape);
    return () => removeEventListener('keydown', closeOnEscape);
  }, [isMobile, mobileNav]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4200);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (page !== 'milestones' || editor || managingUsers) return;
    let cancelled = false;
    const timer = setInterval(async () => {
      try {
        const refreshed = await request('/workspace');
        if (!cancelled) setWorkspace(refreshed);
      } catch { /* non-disruptive refresh; the next navigation or save can retry */ }
    }, 60_000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [page, editor, managingUsers]);
  function edit(key, row = null, status) {
    setEditor({ key, row, status, projectId: page === key ? filters.project : '' });
  }
  async function save(key, row, id) {
    let saved;
    try {
      saved = await request('/records/' + key + (id ? '/' + encodeURIComponent(id) : ''), {
        method: id ? 'PUT' : 'POST',
        body: row,
      });
    } catch (error) {
      if (error.status === 401) {
        onSignedOut();
        return;
      }
      if (error.status === 409 && error.message.startsWith('This record changed.')) {
        try {
          setWorkspace(await request('/workspace'));
        } catch (refreshError) {
          if (refreshError.status === 401) {
            onSignedOut();
            return;
          }
        }
      }
      throw error;
    }
    try {
      setWorkspace(await request('/workspace'));
      setNotice('Saved successfully.');
    } catch (error) {
      if (error.status === 401) {
        onSignedOut();
        return;
      }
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
  }
  async function saveEditor(key, row, id) {
    await save(key, row, id);
    setEditor(null);
  }
  async function moveTask(row, status) {
    await save('tasks', { ...row, status }, row.id);
  }
  async function signOut() {
    setSigningOut(true);
    try {
      await request('/auth/logout', { method: 'POST' });
      onSignedOut();
    } catch (error) {
      if (error.status === 401) onSignedOut();
      else {
        setNotice(error.message);
        setSigningOut(false);
      }
    }
  }
  async function refreshWorkspacePermissions() {
    try {
      setWorkspace(await request('/workspace'));
    } catch (failure) {
      if (failure.status === 401) onSignedOut();
      else setNotice('Permissions saved. Refresh to update the workspace.');
    }
  }

  const overview = page === dashboard;
  const roles = page === rolesPage;
  const spec = modules[page];
  const title = overview ? 'Dashboard' : roles ? rolesTitle : spec.name;
  const pageIcon = overview ? 'grid' : roles ? 'shield' : spec.icon;
  const pageTone = overview ? 'blue' : roles ? 'purple' : timeFinanceModules.includes(page) ? 'green' : 'amber';
  const navOpen = isMobile ? mobileNav : desktopNav;
  const currentModule = overview ? 'projects' : page;
  const mayCreate =
    canCreate?.includes(currentModule) ?? (canWrite.includes(currentModule) &&
      !(user.role === 'Member' && currentModule === 'tasks'));
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  return (
    <div className={'app' + (!isMobile && !desktopNav ? ' nav-collapsed' : '')}>
      <Sidebar
        page={page}
        open={!isMobile || mobileNav}
        compact={!isMobile && !desktopNav}
        navigate={navigate}
        availableModules={availableModules}
        user={user}
        signingOut={signingOut}
        onSignOut={signOut}
      />
      {isMobile && mobileNav && (
        <button
          type="button"
          className="backdrop"
          onClick={() => {
            setMobileNav(false);
            navToggle.current?.focus();
          }}
          aria-label="Close menu"
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-title">
            <button
              type="button"
              ref={navToggle}
              className="icon-button nav-toggle"
              aria-label="Toggle navigation"
              aria-controls="workspace-navigation"
              aria-expanded={navOpen}
              onClick={() => {
                if (isMobile) setMobileNav((open) => !open);
                else setDesktopNav((open) => !open);
              }}
            >
              <Icon name="menu" />
            </button>
            <strong>{title}</strong>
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
                <small>{user.email}</small>
              </div>
            </div>
          </div>
        </header>
        <main>
          <div className="page-head workspace-page-head" data-tone={pageTone} data-page={page}>
            <div>
              {overview && <p className="page-eyebrow">My workspace / Projects</p>}
              {!overview && (
                <button className="back-link" onClick={() => navigate(dashboard)}>
                  ‹ Dashboard
                </button>
              )}
              <div className="workspace-page-title">
                <span className="workspace-page-icon"><Icon name={pageIcon} size={23} /></span>
                <h1>{title}</h1>
              </div>
              <p>
                {overview
                  ? 'Track delivery, effort, and billing across Amnikon’s internal and client projects.'
                  : roles
                    ? 'Review workspace access and assign roles to existing users.'
                    : spec.description}
              </p>
            </div>
            {mayCreate && (
              <Button kind="primary" icon="plus" onClick={() => edit(currentModule)}>
                {overview ? 'New project' : spec.action}
              </Button>
            )}
            {roles && (
              <Button kind="primary" icon="plus" onClick={() => setManagingUsers(true)}>
                Add user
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
          ) : roles ? (
            <RolesPage
              users={users}
              query={query}
              onSignedOut={onSignedOut}
              onRolePermissionsSaved={async (role) => {
                if (role === user.role) await refreshWorkspacePermissions();
              }}
              onModuleAccessSaved={async (account) => {
                setNotice(`Module access saved for ${account.name}.`);
                if (account.id === user.id) await refreshWorkspacePermissions();
              }}
              onRoleChanged={async (account) => {
                if (account.id === user.id) {
                  await refreshWorkspacePermissions();
                  navigate(dashboard);
                } else {
                  setWorkspace((current) => ({
                    ...current,
                    users: current.users.map((item) => item.id === account.id ? account : item),
                  }));
                }
                setNotice(`Role updated for ${account.name}.`);
              }}
            />
          ) : (
            <ModulePage
              page={page}
              data={moduleData}
              availableModules={availableModules}
              query={query}
              edit={edit}
              filters={filters}
              setFilters={setFilters}
              moveTask={moveTask}
              canWriteTasks={canWrite.includes('tasks')}
              user={user}
            />
          )}
        </main>
      </div>
      {editor && (
        <RecordEditor
          editor={editor}
          data={moduleData}
          billingTimeOptions={workspace.billingTimeOptions ?? []}
          users={workspace.projectPeople ?? users}
          user={user}
          writable={(editor.row ? canWrite : canCreate ?? canWrite).includes(editor.key)}
          save={saveEditor}
          cancel={() => setEditor(null)}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          <Icon name="circle" size={19} />
          {notice}
        </div>
      )}
      {managingUsers && (
        <ManageUsers
          users={users}
          onSignedOut={onSignedOut}
          onClose={() => setManagingUsers(false)}
          onCreated={(account) =>
            setWorkspace((current) => ({
              ...current,
              users: [...current.users, account],
              ...(current.projectPeople ? {
                projectPeople: [...current.projectPeople.filter((person) => person.id !== account.id), account],
              } : {}),
            }))
          }
        />
      )}
    </div>
  );
}
