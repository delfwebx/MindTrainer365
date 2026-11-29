import { useAppState } from '../engine/store.js';
import { planSessions, certificateId } from '../engine/progress.js';
import { DEPARTMENTS, planInfo } from '../engine/config.js';
import { prettyDate } from '../engine/dates.js';
import { Brand, Tree, OrgLogo, Icon } from '../components/art.jsx';

export default function Certificate({ planId }) {
  const s = useAppState();
  const plan = s.plans.find((p) => p.id === planId && p.completedOn);
  if (!plan) {
    return (
      <div className="page">
        <h1 className="h-title">Certificate not found</h1>
        <p className="muted small">Certificates appear when you finish a challenge.</p>
        <a className="btn btn-primary btn-block" href="#/orchard">Go to my orchard</a>
      </div>
    );
  }
  const sessions = planSessions(s, plan);
  const avgFirst = sessions.slice(0, 3).reduce((a, b) => a + b.avg, 0) / Math.min(3, sessions.length || 1);
  const avgLast = sessions.slice(-3).reduce((a, b) => a + b.avg, 0) / Math.min(3, sessions.length || 1);
  const growth = Math.round(avgLast - avgFirst);
  const hours = Math.round(sessions.reduce((a, b) => a + b.seconds, 0) / 360) / 10;
  const info = planInfo(plan.days);
  const dept = DEPARTMENTS[s.user.department]?.name;
  const org = s.org?.name;

  return (
    <div className="cert-page">
      <div className="cert-actions no-print">
        <a className="btn btn-ghost btn-small" href="#/orchard"><Icon name="back" size={16} />Orchard</a>
        <button type="button" className="btn btn-primary btn-small" onClick={() => window.print()}><Icon name="print" size={16} />Print or save as PDF</button>
      </div>
      <article className="certificate">
        <header className="row-between">
          <Brand />
          {s.org?.logo ? <OrgLogo org={s.org} /> : <span className="logo-slot">{org || 'ORG LOGO'}</span>}
        </header>
        <div className="cert-main">
          <div className="stack-12 grow">
            <span className="eyebrow green">CERTIFICATE OF COMPLETION</span>
            <span className="muted">This certifies that</span>
            <span className="cert-name">{s.user.name}</span>
            <p className="cert-text">
              {dept ? `of ${dept}${org ? `, ${org},` : ','} ` : ''}has completed the <strong>{plan.days}-day {info.tier} Challenge</strong>: {sessions.length} daily sessions of memory, logic, maths, vocabulary and focus training.
            </p>
          </div>
          <Tree stage={4} scale={info.treeScale} width={220} height={190} />
        </div>
        <div className="cert-stats">
          <div><span>Sessions completed</span><strong>{sessions.length} / {plan.days}</strong></div>
          <div><span>Activities solved</span><strong>{sessions.length * 5}</strong></div>
          <div><span>Score growth</span><strong>{growth >= 0 ? `+${growth}` : growth} pts</strong></div>
          <div><span>Training time</span><strong>{hours} h</strong></div>
        </div>
        <footer className="cert-foot">
          <div className="sign"><div className="sign-line" /><strong>{org ? 'Authorised signatory' : s.user.name}</strong><span>{org || 'Participant'}</span></div>
          <div className="sign"><div className="sign-line" /><strong>Mind Trainer 365</strong><span>Programme</span></div>
          <div className="cert-meta">
            <span>Started {prettyDate(plan.startedOn)}</span>
            <span>Completed {prettyDate(plan.completedOn)}</span>
            <span>Certificate ID {plan.certificateId || certificateId(plan, s)}</span>
          </div>
        </footer>
      </article>
    </div>
  );
}
