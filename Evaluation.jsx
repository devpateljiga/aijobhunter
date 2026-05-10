import { BarChart3, BriefcaseBusiness, FileText, MessageSquareText, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import MetricCard from '../components/MetricCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { adminApi, applicationsApi, cvApi, feedbackApi, recommendationsApi } from '../services/api.js';

export default function Evaluation() {
  const { isAdmin } = useAuth();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    async function load() {
      if (isAdmin) {
        const data = await adminApi.metrics();
        setMetrics(data.metrics);
        return;
      }

      const [cvHistory, recs, apps, feedback] = await Promise.all([
        cvApi.history(),
        recommendationsApi.latest(),
        applicationsApi.list(),
        feedbackApi.mine()
      ]);
      const cvs = cvHistory.cvs || [];
      const recommendations = recs.recommendations || [];
      const feedbackItems = feedback.feedback || [];
      const averageCvScore = cvs.length ? Math.round(cvs.reduce((sum, item) => sum + item.score, 0) / cvs.length) : 0;
      const averageJobMatch = recommendations.length
        ? Math.round(recommendations.reduce((sum, item) => sum + item.matchPercentage, 0) / recommendations.length)
        : 0;
      const averageFeedbackRating = feedbackItems.length
        ? (feedbackItems.reduce((sum, item) => sum + item.overallExperience, 0) / feedbackItems.length).toFixed(1)
        : 0;

      setMetrics({
        users: 1,
        cvAnalyses: cvs.length,
        averageCvScore,
        averageJobMatch,
        averageFeedbackRating,
        applications: apps.applications?.length || 0
      });
    }
    load();
  }, [isAdmin]);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Evaluation support</span>
          <h1>{isAdmin ? 'System evaluation dashboard' : 'Personal results dashboard'}</h1>
          <p>Use these cards in screenshots and the Results and Analysis section of the project report.</p>
        </div>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Users" value={metrics?.users ?? '...'} hint={isAdmin ? 'Registered accounts' : 'Current graduate account'} icon={Users} />
        <MetricCard label="CV analyses" value={metrics?.cvAnalyses ?? '...'} hint="Saved analysis records" icon={FileText} />
        <MetricCard label="Average CV score" value={`${metrics?.averageCvScore ?? 0}/100`} hint="Rule-based scoring" icon={BarChart3} />
        <MetricCard label="Average job match" value={`${metrics?.averageJobMatch ?? 0}%`} hint="Skill overlap score" icon={BriefcaseBusiness} />
        <MetricCard label="Feedback rating" value={`${metrics?.averageFeedbackRating ?? 0}/5`} hint="User evaluation result" icon={MessageSquareText} />
      </div>

      <section className="panel">
        <h2>Evaluation explanation</h2>
        <p>
          These metrics are generated from the application database. They support a simple evaluation method:
          users analyse CVs, generate recommendations, test the career tools, submit ratings, and the system
          calculates measurable outcomes for discussion in the final report.
        </p>
      </section>
    </div>
  );
}
