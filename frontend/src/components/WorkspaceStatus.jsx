import Icon from './Icon.jsx';

export default function WorkspaceStatus({ status, error, retry, children }) {
  return (
    <main className="access-shell">
      <section className="panel access-panel" aria-labelledby="access-title">
        <div className="access-head">
          <span className="brand-icon">
            <Icon name="logo" size={25} />
          </span>
          <div>
            <strong>Projects</strong>
            <small>AMNIKON TECHNOLOGIES</small>
          </div>
          {children}
        </div>
        <h1 id="access-title">
          {
            {
              loading: 'Opening workspace',
              failed: 'Workspace unavailable',
            }[status]
          }
        </h1>
        {status === 'loading' && <p role="status">Connecting to Projects…</p>}
        {status === 'failed' && (
          <>
            <p className="access-error" role="alert">
              {error}
            </p>
            <button type="button" className="button primary" onClick={retry}>
              Try again
            </button>
          </>
        )}
      </section>
    </main>
  );
}
