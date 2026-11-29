import { Brand, Tree, Icon } from '../components/art.jsx';
import { go } from '../nav.js';

export default function Welcome() {
  return (
    <div className="page welcome">
      <Brand />
      <div className="center"><Tree stage={4} width={220} height={180} label="A healthy tree" /></div>
      <div className="stack-8">
        <h1 className="h-hero">Ten minutes a day.<br />Watch your mind grow.</h1>
        <p className="muted">Five quick brain games every day, tuned to the work you do. Miss a day and your tree wilts. Keep going and it grows into a forest.</p>
      </div>
      <div className="stack-12">
        <button type="button" className="btn btn-outline btn-block" onClick={() => go('signup/google')}><Icon name="google" size={20} />Continue with Google</button>
        <button type="button" className="btn btn-outline btn-block" onClick={() => go('signup/facebook')}><Icon name="facebook" size={20} />Continue with Facebook</button>
        <div className="divider">or</div>
        <a className="btn btn-primary btn-block" href="#/signup">Sign up with email</a>
      </div>
      <div className="stack-8 center mt-auto">
        <p className="small muted">Already growing? <a href="#/login" className="link">Log in</a></p>
        <p className="tiny muted">Joining with your organisation? Use your work email and add your organisation code in the next step.</p>
      </div>
    </div>
  );
}
