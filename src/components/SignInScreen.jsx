import { useState } from 'react';
import { Button, FluentProvider, Input, Spinner, webLightTheme } from '@fluentui/react-components';
import { ArrowEnter20Regular, Checkmark20Filled, Eye20Regular, EyeOff20Regular, LockClosed20Regular, Person20Regular } from '@fluentui/react-icons';
import ModuleIcon from './ModuleIcon';
import { modules } from '../data/modules';
import './SignInScreen.css';

const DEMO_USERNAME = 'demo';
const DEMO_PASSWORD = 'demo123';

export default function SignInScreen({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState('');
  const [footerNote, setFooterNote] = useState('');
  const [signInState, setSignInState] = useState('idle');
  const submit = event => {
    event.preventDefault();
    if (signInState !== 'idle') return;
    if ((username.trim() === DEMO_USERNAME || username.trim() === 'partner') && password === DEMO_PASSWORD) {
      setMessage('');
      setSignInState('loading');
      window.setTimeout(() => {
        setSignInState('success');
        window.setTimeout(() => onSuccess?.(username.trim() === 'partner' ? 'partner' : 'facility'), 480);
      }, 1000);
      return;
    }
    setMessage(username.trim() && password ? 'Those details do not match the demo credentials shown below.' : 'Enter the demo username and password shown below.');
  };
  return <FluentProvider theme={webLightTheme}><main className="signin-screen">
    <div className="signin-shape signin-shape-top" aria-hidden="true"/><div className="signin-shape signin-shape-top-secondary" aria-hidden="true"/><div className="signin-shape signin-shape-bottom-a" aria-hidden="true"/><div className="signin-shape signin-shape-bottom-b" aria-hidden="true"/>
    <div className="signin-layout">
      <section className="signin-brand-panel" aria-label="ELV Facility Management overview">
        <div className="signin-brand-heading"><ModuleIcon moduleId="building" size={70} label="ELV Facility Management"/><span className="signin-brand-divider"/><div><h1>ELV Facility Management</h1><p>A unified platform to manage, monitor, and<br className="signin-wide-break"/> maintain your ELV infrastructure.</p></div></div>
        <div className="signin-module-grid" aria-label="Available facility management modules">{modules.map(module => <div className="signin-module-tile" key={module.id} title={module.lines.join(' ')}><ModuleIcon moduleId={module.id} size={48} label={module.lines.join(' ')}/></div>)}</div>
      </section>
      <div className="signin-divider" aria-hidden="true"/>
      <section className="signin-form-panel" aria-labelledby="signin-heading"><div className="signin-form-wrap"><h2 id="signin-heading">Sign In</h2><p>Access your facility management dashboard</p><form onSubmit={submit} noValidate>
        <Input className="signin-field" appearance="outline" size="large" contentBefore={<Person20Regular className="signin-input-icon" aria-hidden="true"/>} autoComplete="username" aria-label="Username" placeholder="Username" value={username} onChange={event => { setUsername(event.target.value); setMessage(''); }}/>
        <Input className="signin-field" appearance="outline" size="large" contentBefore={<LockClosed20Regular className="signin-input-icon" aria-hidden="true"/>} contentAfter={<Button type="button" appearance="subtle" size="small" className="signin-password-toggle" aria-label={visible ? 'Hide password' : 'Show password'} icon={visible ? <Eye20Regular/> : <EyeOff20Regular/>} onClick={() => setVisible(value => !value)}/>} autoComplete="current-password" aria-label="Password" placeholder="Password" type={visible ? 'text' : 'password'} value={password} onChange={event => { setPassword(event.target.value); setMessage(''); }}/>
        <div className="signin-options"><label className="signin-remember"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)}/><span>Remember me</span></label><Button type="button" appearance="subtle" size="medium" className="signin-forgot" onClick={() => setMessage('Password recovery is not connected in this preview.')}>Forgot password?</Button></div>
        {message && <div className="signin-message" role="status">{message}</div>}
        <Button className={`signin-submit${signInState === 'success' ? ' is-success' : ''}`} appearance="primary" size="large" icon={signInState === 'loading' ? <Spinner size="tiny"/> : signInState === 'success' ? <Checkmark20Filled/> : <ArrowEnter20Regular/>} type="submit" disabled={signInState === 'loading'} aria-busy={signInState === 'loading'}>{signInState === 'loading' ? 'Signing in…' : signInState === 'success' ? 'Signed in' : 'Sign In'}</Button>
      </form></div></section>
    </div>
    <footer className="signin-footer">
      <div className="signin-demo-credentials" aria-label="Demo login credentials">
        <span className="signin-demo-label">Demo sign in</span>
        <span>Facility <code>demo</code> · Partner <code>partner</code></span>
        <span aria-hidden="true" className="signin-footer-separator">·</span>
        <span>Password <code>demo123</code></span>
      </div>
      <nav className="signin-legal-links" aria-label="Legal information">
        <Button type="button" appearance="subtle" size="small" onClick={() => setFooterNote('Privacy policy details are not configured in this preview.')}>Privacy Policy</Button>
        <span aria-hidden="true" className="signin-footer-separator">·</span>
        <Button type="button" appearance="subtle" size="small" onClick={() => setFooterNote('Terms and conditions are not configured in this preview.')}>Terms &amp; Conditions</Button>
      </nav>
      <span className="signin-credit">Designed and developed by <strong>Onyx Labs</strong></span>
      <span className="signin-version">ELV FM · v1.0</span>
      {footerNote && <span className="signin-footer-note" role="status">{footerNote}</span>}
    </footer>
  </main></FluentProvider>;
}
