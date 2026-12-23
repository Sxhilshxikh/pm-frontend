import Icon from '../../components/Icon.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import SignInForm from './SignInForm.jsx';
import MicrosoftSignIn from './MicrosoftSignIn.jsx';
import '../../styles/sign-in.css';

function ProjectsBrand() {
  return (
    <div className="sign-in-brand">
      <span className="brand-icon"><Icon name="logo" /></span>
      <strong>Projects</strong>
      <span>Amnikon Technologies</span>
    </div>
  );
}

export default function SignInPage({ onSignedIn }) {
  return (
    <main className="sign-in-shell">
      <div className="sign-in-card">
        <div className="sign-in-welcome" aria-hidden="true">
          <div className="sign-in-orb" />
          <ProjectsBrand />
          <p className="sign-in-welcome-title">Welcome to<br />Projects</p>
          <p className="sign-in-welcome-copy">
            Plan, track, and deliver internal<br />and client projects in one place.
          </p>
        </div>
        <section className="sign-in-panel" aria-labelledby="sign-in-title">
          <div className="sign-in-theme"><ThemeToggle /></div>
          <div className="sign-in-panel-content">
            <ProjectsBrand />
            <h1 id="sign-in-title">Welcome Back</h1>
            <p className="sign-in-intro">Sign in to continue to Amnikon Projects</p>
            <SignInForm onSignedIn={onSignedIn} />
            <MicrosoftSignIn />
          </div>
        </section>
      </div>
    </main>
  );
}
