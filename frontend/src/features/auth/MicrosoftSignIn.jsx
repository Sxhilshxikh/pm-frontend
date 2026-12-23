import { useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { request } from '../../services/api.js';

export default function MicrosoftSignIn() {
  const [provider, setProvider] = useState({ loading: true });
  const [failed] = useState(() => new URLSearchParams(window.location.search).get('microsoftSignIn') === 'failed');

  useEffect(() => {
    const controller = new AbortController();
    request('/auth/providers', { signal: controller.signal })
      .then(({ microsoft }) => {
        if (!controller.signal.aborted) setProvider({ url: microsoft });
      })
      .catch(() => {
        if (!controller.signal.aborted) setProvider({ unavailable: true });
      });
    return () => controller.abort();
  }, []);

  const contents = (
    <>
      <span className="microsoft-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>Sign in with Microsoft</span>
      <Icon name="arrow" size={19} />
    </>
  );
  return (
    <div className="sign-in-alternative">
      <div className="sign-in-divider">OR</div>
      {provider.url ? (
        <a className="button microsoft-sign-in" href={provider.url}>{contents}</a>
      ) : (
        <button className="button microsoft-sign-in" type="button" disabled>{contents}</button>
      )}
      {failed && <p className="microsoft-status" role="alert">Microsoft sign-in could not be completed. Contact your workspace administrator if your account needs to be linked.</p>}
      {!provider.url && !provider.loading && !failed && (
        <p className="microsoft-status">
          {provider.unavailable ? 'Microsoft sign-in is temporarily unavailable.' : 'Microsoft sign-in requires workspace setup.'}
        </p>
      )}
    </div>
  );
}
