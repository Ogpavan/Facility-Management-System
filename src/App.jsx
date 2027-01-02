import { useEffect, useRef, useState } from 'react';
import { AlertOn24Filled, ArrowLeft20Regular, GridDots24Filled, QuestionCircle24Filled, Settings24Filled } from '@fluentui/react-icons';
import './App.css';
import ModuleIcon from './components/ModuleIcon';
import ModuleWorkspace from './components/ModuleWorkspace';
import { modules } from './data/modules';
import { moduleDefaultRoute, moduleNavigation, navigationRoutes } from './data/moduleNavigation';
import useRevealHighlight from './hooks/useRevealHighlight';
import SignInScreen from './components/SignInScreen';
import PlatformAdmin from './components/PlatformAdmin';

const HOME_ROUTE = '/home';
const SIGN_IN_ROUTE = '/sign-in';
const PLATFORM_ADMIN_ROUTE = '/platform';
const LAST_ROUTES_KEY = 'elv.navigation.last-routes';

function readRoute() {
  const path = window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : HOME_ROUTE;
  return path === HOME_ROUTE || path === SIGN_IN_ROUTE || path === PLATFORM_ADMIN_ROUTE || navigationRoutes[path] ? path : HOME_ROUTE;
}

function HeaderButton({ label, icon: IconComponent, badge, onClick, active }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className={`header-button reveal-surface${active ? ' is-active' : ''}`} aria-label={label} title={label} onClick={onClick}>
    <IconComponent className="navbar-system-icon reveal-content" aria-hidden="true"/>{badge && <span className="notification-count">{badge}</span>}
  </button>;
}

function BrandMark({ moduleOpen, onBack }) {
  if (!moduleOpen) return <div className="brand-mark"><ModuleIcon moduleId="building" size={32} label="ELV Facility Management"/></div>;
  return <button className="brand-mark brand-mark-back" onClick={onBack} aria-label="Back to applications" title="Back to applications">
    <ModuleIcon moduleId="building" size={32} label=""/><ArrowLeft20Regular className="brand-back-icon" aria-hidden="true"/>
  </button>;
}

function AppHeader({ module, onHome, onModuleSelect, onSignOut, theme, setTheme }) {
  const [menu, setMenu] = useState(null);
  const toggle = name => setMenu(current => current === name ? null : name);
  const title = module ? module.lines.join(' ') : 'ELV Facility Management';
  return <header className="app-header">
    <div className="brand">
      <BrandMark moduleOpen={Boolean(module)} onBack={onHome}/>
      <div className="header-divider"/>
      <div className="brand-copy"><div className="app-title">{title}</div></div>
    </div>
    <div className="header-actions">
      <div className="menu-anchor"><HeaderButton label="Applications" icon={GridDots24Filled} active={menu === 'apps'} onClick={() => toggle('apps')}/>{menu === 'apps' && <Menu title="Applications" items={modules} onChoose={item => { onModuleSelect(item); setMenu(null); }}/>}</div>
      <div className="menu-anchor"><HeaderButton label="Notifications" icon={AlertOn24Filled} badge="2" active={menu === 'notifications'} onClick={() => toggle('notifications')}/>{menu === 'notifications' && <Menu title="Notifications" items={['2 new notifications', 'UI preview · No hardware connected']} onChoose={() => setMenu(null)}/>}</div>
      <div className="menu-anchor"><HeaderButton label="Help" icon={QuestionCircle24Filled} active={menu === 'help'} onClick={() => toggle('help')}/>{menu === 'help' && <Menu title="Help & support" items={['Help center', 'About ELV Facility Management']} onChoose={() => setMenu(null)}/>}</div>
      <div className="menu-anchor"><HeaderButton label="Settings" icon={Settings24Filled} active={menu === 'settings'} onClick={() => toggle('settings')}/>{menu === 'settings' && <Menu title="Settings" items={[`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`, 'Preferences']} onChoose={item => { if (item.startsWith('Switch')) setTheme(theme === 'light' ? 'dark' : 'light'); setMenu(null); }}/>}</div>
      <div className="header-divider actions-divider"/>
      <div className="menu-anchor profile-anchor"><ProfileButton onClick={() => toggle('profile')} expanded={menu === 'profile'}/>{menu === 'profile' && <Menu title="Facility Admin" items={['My profile', 'Sign out']} onChoose={item => { if (item === 'Sign out') onSignOut(); setMenu(null); }}/>}</div>
      <div className="avatar-wrap"><AvatarButton onClick={() => toggle('profile')}/><span className="online-dot"/></div>
    </div>
  </header>;
}

function ProfileButton({ onClick, expanded }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className="profile-button reveal-surface" onClick={onClick} aria-expanded={expanded}><span className="reveal-content">Facility Admin</span><span className="chevron reveal-content"/></button>;
}

function AvatarButton({ onClick }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className="avatar reveal-surface" aria-label="User profile" onClick={onClick}><span className="reveal-content">FA</span></button>;
}

function Menu({ title, items, onChoose }) {
  return <div className="popover" role="menu"><div className="popover-title">{title}</div>{items.map(item => {
    const label = typeof item === 'string' ? item : item.lines.join(' ');
    return <MenuItem key={label} item={item} label={label} onChoose={onChoose}/>;
  })}</div>;
}

function MenuItem({ item, label, onChoose }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className="reveal-surface" role="menuitem" onClick={() => onChoose(item)}>{typeof item !== 'string' && <ModuleIcon moduleId={item.id} size={24} label={label}/>}<span className="reveal-content">{label}</span></button>;
}

function ModuleTile({ module, onActivate }) {
  const ref = useRevealHighlight({ proximity: true });
  return <button ref={ref} className="module-tile reveal-surface" onClick={() => onActivate(module)} aria-label={module.lines.join(' ')}>
    <ModuleIcon moduleId={module.id} size={48} label={module.lines.join(' ')}/>
    <span className="module-label reveal-content"><span>{module.lines[0]}</span><span>{module.lines[1]}</span></span>
  </button>;
}

function Launcher({ onModuleSelect }) {
  return <main className="launcher-background">
    <section className="launcher-grid" aria-label="Applications">
      {modules.map(module => <ModuleTile key={module.id} module={module} onActivate={onModuleSelect}/>)}
    </section>
    <footer className="launcher-footer"><span>Facility: Main Campus</span><span className="footer-credit">Designed and developed by <strong>Onryx Labs</strong></span><span className="footer-version">ELV FM · v1.0</span></footer>
  </main>;
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [theme, setTheme] = useState('light');
  const appRef = useRef(null);
  const module = route === HOME_ROUTE || route === SIGN_IN_ROUTE || route === PLATFORM_ADMIN_ROUTE ? null : modules.find(entry => entry.id === route.split('/')[1]) ?? null;
  const item = navigationRoutes[route];

  useEffect(() => {
    const syncRoute = () => {
      const next = readRoute();
      setRoute(next);
      if (next !== HOME_ROUTE) {
        try {
          const last = JSON.parse(localStorage.getItem(LAST_ROUTES_KEY) || '{}');
          last[next.split('/')[1]] = next;
          localStorage.setItem(LAST_ROUTES_KEY, JSON.stringify(last));
        } catch { /* current route remains valid without storage */ }
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const navigate = path => {
    const safePath = path === HOME_ROUTE || path === SIGN_IN_ROUTE || path === PLATFORM_ADMIN_ROUTE || navigationRoutes[path] ? path : HOME_ROUTE;
    if (safePath !== route) window.history.pushState({}, '', `#${safePath}`);
    setRoute(safePath);
    if (safePath !== HOME_ROUTE) {
      try {
        const last = JSON.parse(localStorage.getItem(LAST_ROUTES_KEY) || '{}');
        last[safePath.split('/')[1]] = safePath;
        localStorage.setItem(LAST_ROUTES_KEY, JSON.stringify(last));
      } catch { /* route remains usable when storage is unavailable */ }
    }
  };

  const selectModule = selected => {
    try {
      const last = JSON.parse(localStorage.getItem(LAST_ROUTES_KEY) || '{}');
      const candidate = last[selected.id];
      navigate(candidate && navigationRoutes[candidate] ? candidate : moduleDefaultRoute(selected.id));
    } catch {
      navigate(moduleDefaultRoute(selected.id));
    }
  };

  useEffect(() => {
    const escape = event => { if (event.key === 'Escape' && route !== HOME_ROUTE) navigate(HOME_ROUTE); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [route]);

  return <div ref={appRef} className={`app-shell theme-${theme}`}>
    {route === SIGN_IN_ROUTE || (route === PLATFORM_ADMIN_ROUTE && sessionStorage.getItem('elv.partner.access') !== 'partner') ? <SignInScreen onSuccess={role => { if(role === 'partner'){sessionStorage.setItem('elv.partner.access','partner');navigate(PLATFORM_ADMIN_ROUTE);} else {sessionStorage.removeItem('elv.partner.access');navigate(HOME_ROUTE);} }}/> : route === PLATFORM_ADMIN_ROUTE ? <PlatformAdmin onOpenWorkspace={() => navigate(HOME_ROUTE)}/> : <>
      <AppHeader module={module} onHome={() => navigate(HOME_ROUTE)} onModuleSelect={selectModule} onSignOut={() => navigate(SIGN_IN_ROUTE)} theme={theme} setTheme={setTheme}/>
      {route === HOME_ROUTE || !module || !item ? <Launcher onModuleSelect={selectModule}/> : <ModuleWorkspace key={module.id} module={module} activeRoute={route} activeItem={item} onNavigate={navigate} onHome={() => navigate(HOME_ROUTE)}/>}
    </>}
  </div>;
}
