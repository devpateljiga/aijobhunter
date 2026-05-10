import { BarChart3, FileText, MessageSquareText, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import MetricCard from '../components/MetricCard.jsx';
import { adminApi } from '../services/api.js';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [cvs, setCvs] = useState([]);
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    async function load() {
      const [metricData, userData, cvData, feedbackData] = await Promise.all([
        adminApi.metrics(),
        adminApi.users(),
        adminApi.cvs(),
        adminApi.feedback()
      ]);
      setMetrics(metricData.metrics);
      setUsers(userData.users || []);
      setCvs(cvData.cvs || []);
      setFeedback(feedbackData.feedback || []);
    }
    load();
  }, []);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Admin dashboard</span>
          <h1>System overview</h1>
          <p>View users, CV analysis records, feedback, and evaluation metrics.</p>
        </div>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Users" value={metrics?.users ?? '...'} hint="Registered accounts" icon={Users} />
        <MetricCard label="CV analyses" value={metrics?.cvAnalyses ?? '...'} hint="Stored CV records" icon={FileText} />
        <MetricCard label="Avg CV score" value={`${metrics?.averageCvScore ?? 0}/100`} hint="Across all analyses" icon={BarChart3} />
        <MetricCard label="Avg feedback" value={`${metrics?.averageFeedbackRating ?? 0}/5`} hint="Overall experience" icon={MessageSquareText} />
      </div>

      <section className="panel">
        <div className="panel-heading"><h2>Registered users</h2></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>CVs</th><th>Applications</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{user.cv_count}</td><td>{user.application_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="two-column">
        <section className="panel">
          <div className="panel-heading"><h2>Recent CV analyses</h2></div>
          <div className="stack-list">
            {cvs.slice(0, 6).map((cv) => (
              <article className="compact-row" key={cv.id}>
                <div><strong>{cv.userName}</strong><span>{cv.fileName}</span></div>
                <b>{cv.score}/100</b>
              </article>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading"><h2>Recent feedback</h2></div>
          <div className="stack-list">
            {feedback.slice(0, 6).map((item) => (
              <article className="feedback-item" key={item.id}>
                <strong>{item.userName} - {item.overallExperience}/5</strong>
                <span>{item.userEmail}</span>
                {item.comments && <p>{item.comments}</p>}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
