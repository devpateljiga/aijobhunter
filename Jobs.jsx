import { RefreshCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import SkillBadge from '../components/SkillBadge.jsx';
import { jobsApi, recommendationsApi } from '../services/api.js';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    const [jobData, recData] = await Promise.all([jobsApi.list(), recommendationsApi.latest()]);
    setJobs(jobData.jobs || []);
    setRecommendations(recData.recommendations || []);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const generate = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await recommendationsApi.generate();
      setRecommendations(data.recommendations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cards = recommendations.length
    ? recommendations.map((rec) => ({ ...rec.job, recommendation: rec }))
    : jobs.map((job) => ({ ...job, recommendation: null }));

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Job matching</span>
          <h1>Graduate job recommendations</h1>
          <p>Compare detected CV skills against sample graduate job requirements and explain the match.</p>
        </div>
        <button className="button primary" onClick={generate} disabled={loading}>
          <RefreshCcw size={18} />
          Generate matches
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {loading && <div className="panel">Loading jobs...</div>}

      <div className="job-grid">
        {cards.map((job) => {
          const rec = job.recommendation;
          return (
            <article className="job-card" key={`${job.id}-${rec?.id || 'job'}`}>
              <div className="job-top">
                <div>
                  <h2>{job.title}</h2>
                  <p>{job.company} - {job.location}</p>
                </div>
                <span className="match-pill">{rec ? `${rec.matchPercentage}%` : 'New'}</span>
              </div>
              <p>{job.description}</p>
              <strong>{job.salaryRange}</strong>
              <div className="badge-row">
                {job.requiredSkills.map((skill) => <SkillBadge key={skill}>{skill}</SkillBadge>)}
              </div>
              {rec && (
                <div className="match-detail">
                  <p><strong>Matched:</strong> {rec.matchedSkills.join(', ') || 'No direct match yet'}</p>
                  <p><strong>Missing:</strong> {rec.missingSkills.join(', ') || 'No major skill gaps'}</p>
                  <p>{rec.reason}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
