import { BarChart3, BriefcaseBusiness, ClipboardList, FileText, MessageSquareText, PenLine } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MetricCard from '../components/MetricCard.jsx';
import SkillBadge from '../components/SkillBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { applicationsApi, cvApi, recommendationsApi } from '../services/api.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [latestCv, setLatestCv] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [cvData, recData, appData] = await Promise.all([
          cvApi.latest(),
          recommendationsApi.latest(),
          applicationsApi.list()
        ]);
        setLatestCv(cvData.cv);
        setRecommendations(recData.recommendations || []);
        setApplications(appData.applications || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const topMatch = recommendations[0];

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Graduate dashboard</span>
          <h1>Welcome, {user?.name}</h1>
          <p>Track your CV readiness, recommended jobs, cover letters, interviews, applications, and feedback.</p>
        </div>
        <Link to="/cv-analysis" className="button primary">
          Analyse CV
        </Link>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Latest CV score" value={latestCv ? `${latestCv.score}/100` : 'No CV yet'} hint="Rule-based readiness score" icon={FileText} />
        <MetricCard label="Top job match" value={topMatch ? `${topMatch.matchPercentage}%` : 'Generate'} hint={topMatch?.job?.title || 'Based on CV skills'} icon={BriefcaseBusiness} />
        <MetricCard label="Applications" value={applications.length} hint="Saved and tracked roles" icon={ClipboardList} />
        <MetricCard label="System mode" value="Prototype" hint="No paid AI APIs required" icon={BarChart3} />
      </div>

      {loading ? (
        <div className="panel">Loading dashboard...</div>
      ) : (
        <div className="dashboard-grid">
          <section className="panel wide">
            <div className="panel-heading">
              <h2>CV analysis snapshot</h2>
              <Link to="/cv-analysis">Open</Link>
            </div>
            {latestCv ? (
              <>
                <div className="progress-row">
                  <span>CV score</span>
                  <strong>{latestCv.score}%</strong>
                </div>
                <div className="progress"><span style={{ width: `${latestCv.score}%` }} /></div>
                <div className="badge-row">
                  {latestCv.detectedSkills.slice(0, 8).map((skill) => <SkillBadge key={skill}>{skill}</SkillBadge>)}
                </div>
              </>
            ) : (
              <p>No CV has been analysed yet. Start with the CV Analysis page.</p>
            )}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h2>Recommended jobs</h2>
              <Link to="/jobs">View</Link>
            </div>
            {recommendations.slice(0, 3).map((rec) => (
              <div className="compact-row" key={rec.id}>
                <div>
                  <strong>{rec.job.title}</strong>
                  <span>{rec.job.company}</span>
                </div>
                <b>{rec.matchPercentage}%</b>
              </div>
            ))}
            {!recommendations.length && <p>Generate recommendations after analysing your CV.</p>}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h2>Quick actions</h2>
            </div>
            <div className="quick-actions">
              <Link to="/cover-letter"><PenLine size={18} /> Cover letter</Link>
              <Link to="/cv-generator"><FileText size={18} /> CV generator</Link>
              <Link to="/interview"><MessageSquareText size={18} /> Interview prep</Link>
              <Link to="/applications"><ClipboardList size={18} /> Application tracker</Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
