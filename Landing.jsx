import { ArrowRight, BriefcaseBusiness, ClipboardCheck, FileText, PenLine, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  { icon: FileText, title: 'CV Analysis', text: 'Score CV quality, detect skills, and identify missing graduate employability keywords.' },
  { icon: BriefcaseBusiness, title: 'Job Matching', text: 'Compare CV skills with sample graduate roles and explain each match percentage.' },
  { icon: PenLine, title: 'Cover Letters', text: 'Generate tailored graduate-level cover letters from role and experience details.' },
  { icon: ClipboardCheck, title: 'Application Tracking', text: 'Save job applications, update statuses, and prepare for interviews in one workspace.' }
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="brand dark">
          <Sparkles size={24} />
          <span>AI Career Assistant</span>
        </Link>
        <div>
          <Link to="/login" className="ghost-link">Login</Link>
          <Link to="/register" className="button primary">Register</Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-overlay">
          <span className="hero-tag">Final Year Project Prototype</span>
          <h1>AI-Powered Career Assistant Web Application for Graduates</h1>
          <p>
            A complete graduate employability platform for CV improvement, job matching,
            cover letter generation, interview preparation, and application tracking.
          </p>
          <div className="button-row">
            <Link to="/register" className="button primary">
              Start as Graduate <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="button secondary">Use Demo Login</Link>
            <a href="/client-app.html" className="button secondary">Open Client App</a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">Core features</span>
          <h2>Everything needed for a realistic project demonstration</h2>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <article className="feature-card" key={title}>
              <Icon size={28} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section split-band">
        <div>
          <span className="eyebrow">How it works</span>
          <h2>Rule-based AI logic that is easy to explain in a report</h2>
        </div>
        <div className="steps">
          <div><strong>1</strong><span>Graduate uploads or pastes CV text.</span></div>
          <div><strong>2</strong><span>The system extracts skills and scores CV quality.</span></div>
          <div><strong>3</strong><span>Jobs are ranked by skill overlap and missing requirements.</span></div>
          <div><strong>4</strong><span>The graduate generates letters, prepares interviews, and tracks applications.</span></div>
        </div>
      </section>
    </div>
  );
}
