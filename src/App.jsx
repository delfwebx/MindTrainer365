import { useEffect, useState } from 'react';
import { useAppState } from './engine/store.js';
import { activePlan, completedPlans } from './engine/progress.js';
import { Icon } from './components/art.jsx';
import { go } from './nav.js';
import { useAuth } from './cloud/sync.js';
import { Brand, Tree } from './components/art.jsx';
import ResetPassword from './screens/ResetPassword.jsx';

import Welcome from './screens/Welcome.jsx';
import SignUp from './screens/SignUp.jsx';
import Onboarding from './screens/Onboarding.jsx';
import ChoosePlan from './screens/ChoosePlan.jsx';
import Home from './screens/Home.jsx';
import Session from './screens/Session.jsx';
import Results from './screens/Results.jsx';
import Library from './screens/Library.jsx';
import Practice from './screens/Practice.jsx';
import Forest from './screens/Forest.jsx';
import Orchard from './screens/Orchard.jsx';
import Progress from './screens/Progress.jsx';
import Me from './screens/Me.jsx';
import Certificate from './screens/Certificate.jsx';
import NextChallenge from './screens/NextChallenge.jsx';
import OrgDashboard from './screens/OrgDashboard.jsx';

function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [name = '', ...rest] = h.split('/');
  return { name, param: rest.join('/') };
}


function useRoute() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const on = () => { setRoute(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

const TABS = [
  { name: 'home', label: 'Home', icon: 'home' },
  { name: 'progress', label: 'Progress', icon: 'progress' },
  { name: 'games', label: 'Games', icon: 'games' },
  { name: 'forest', label: 'Forest', icon: 'forest' },
  { name: 'me', label: 'Me', icon: 'me' },
];

function BottomNav({ current }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map((t) => (
        <a key={t.name} href={`#/${t.name}`} className={current === t.name ? 'tab on' : 'tab'} aria-current={current === t.name ? 'page' : undefined}>
          <Icon name={t.icon} />
          <span>{t.label}</span>
        </a>
      ))}
    </nav>
  );
}

// Decides where a player belongs when they open a page they can't use yet.
function gate(s, name, auth) {
  const open = ['welcome', 'signup', 'login', 'forgot'];
  if (auth.recovery) return 'reset';
  if (auth.status !== 'signedIn' || !s.user) return open.includes(name) ? name : 'welcome';
  if (!s.user.department) return 'onboarding';
  if (open.includes(name)) return 'home';
  const plan = activePlan(s);
  const needsPlan = !plan && completedPlans(s).length === 0;
  if (needsPlan && !['plan', 'onboarding', 'me', 'games', 'practice'].includes(name)) return 'plan';
  if (!plan && completedPlans(s).length > 0 && ['home', 'session', 'plan'].includes(name)) return 'next';
  return name || 'home';
}

export default function App() {
  const s = useAppState();
  const route = useRoute();
  const auth = useAuth();
  const target = auth.status === 'loading' || auth.status === 'syncing' ? null : gate(s, route.name, auth);

  useEffect(() => {
    if (target && target !== route.name) go(target);
  }, [target, route.name]);

  if (!target) {
    return (
      <div className="app">
        <main className="screen"><div className="page center splash">
          <Brand />
          <Tree stage={2} width={160} height={140} />
          <p className="muted small" role="status">{auth.status === 'syncing' ? 'Loading your trees…' : 'Starting up…'}</p>
        </div></main>
      </div>
    );
  }

  const screens = {
    welcome: <Welcome />,
    signup: <SignUp mode="signup" provider={route.param} />,
    login: <SignUp mode="login" />,
    forgot: <SignUp mode="forgot" />,
    reset: <ResetPassword />,
    onboarding: <Onboarding />,
    plan: <ChoosePlan />,
    home: <Home />,
    session: <Session />,
    results: <Results />,
    games: <Library />,
    practice: <Practice gameId={route.param} />,
    forest: <Forest />,
    orchard: <Orchard />,
    progress: <Progress />,
    me: <Me />,
    certificate: <Certificate planId={route.param} />,
    next: <NextChallenge />,
    org: <OrgDashboard />,
  };
  const screen = screens[target] || screens.home;
  const showNav = TABS.some((t) => t.name === target) || ['orchard'].includes(target);
  const wide = target === 'org' || target === 'certificate';

  return (
    <div className={wide ? 'app wide' : 'app'}>
      <main className={showNav ? 'screen with-nav' : 'screen'}>{screen}</main>
      {showNav && <BottomNav current={target === 'orchard' ? 'progress' : target} />}
    </div>
  );
}
