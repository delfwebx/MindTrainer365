import { useState } from 'react';
import { Brand, Tree, Icon } from '../components/art.jsx';
import { go } from '../nav.js';
import { useAppState } from '../engine/store.js';
import { PROVIDERS, friendlyError } from '../cloud/client.js';
import { socialSignIn, useAuth } from '../cloud/sync.js';

export default function Welcome() {
  const s = useAppState();
  const auth = useAuth();
  const [error, setError] = useState('');
  const hasLocal = s.sessions.length > 0;

  function social(p) {
    if (PROVIDERS[p]) socialSignIn(p).catch((err) => setError(friendlyError(err)));
    else go(`signup/${p}`);
  }

  return (
    <div className="page welcome">
      <Brand />
      <div className="center"><Tree stage={4} width={220} height={180} label="A healthy tree" /></div>
      <div className="stack-8">
        <h1 className="h-hero">Ten minutes a day.<br />Watch your mind grow.</h1>
        <p className="muted">Five quick brain games every day. Miss a day and your tree wilts. Keep going and it grows into a forest.</p>
      </div>
      {hasLocal && (
        <div className="notice">You have {s.sessions.length} session{s.sessions.length === 1 ? '' : 's'} saved on this device. Create an account or log in and they move into your account.</div>
      )}
      {(error || auth.error) && <p className="error" role="alert">{error || auth.error}</p>}
      <div className="stack-12">
        <button type="button" className="btn btn-outline btn-block" onClick={() => social('google')}><Icon name="google" size={20} />Continue with Google</button>
        <button type="button" className="btn btn-outline btn-block" onClick={() => social('facebook')}><Icon name="facebook" size={20} />Continue with Facebook</button>
        <div className="divider">or</div>
        <a className="btn btn-primary btn-block" href="#/signup">Sign up with email</a>
      </div>
      <div className="stack-8 center mt-auto">
        <p className="small muted">Already growing? <a href="#/login" className="link">Log in</a></p>
        <p className="tiny muted">Joining with your organisation? After sign-up, enter the join code your admin gave you.</p>
      </div>
    </div>
  );
}
