import { FileUp, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import SkillBadge from '../components/SkillBadge.jsx';
import { cvApi } from '../services/api.js';

const sampleCv = `Profile
Computer Science graduate with experience building React and Node.js projects.

Skills
JavaScript, React, HTML, CSS, SQL, Git, communication, teamwork, problem solving

Education
BSc Computer Science, final year project focused on AI career support.

Projects
Developed a responsive web application using React, Express and SQLite. Implemented REST API endpoints, tested core user flows, and presented results to peers.

Experience
Collaborated in an agile team, documented technical decisions, and improved usability based on feedback.`;

export default function CvAnalysis() {
  const [cvText, setCvText] = useState(() => localStorage.getItem('generatedCvText') || sampleCv);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    const data = await cvApi.history();
    setHistory(data.cvs || []);
  };

  useEffect(() => {
    const generated = localStorage.getItem('generatedCvText');
    if (generated) {
      setCvText(generated);
      localStorage.removeItem('generatedCvText');
    }
    loadHistory().catch(() => {});
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('cvText', cvText);
      if (file) formData.append('cvFile', file);
      const data = await cvApi.analyse(formData);
      setResult(data.analysis);
      await loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const analysis = result || history[0];

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CV upload and analysis</span>
          <h1>Analyse graduate CV readiness</h1>
          <p>Upload a file for recording and paste CV text for rule-based AI scoring, skills detection, and ATS recommendations.</p>
        </div>
      </div>

      <div className="two-column">
        <section className="panel">
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Upload CV file
              <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={(event) => setFile(event.target.files[0])} />
            </label>
            <label>
              Paste CV text for analysis
              <textarea rows="17" value={cvText} onChange={(event) => setCvText(event.target.value)} required />
            </label>
            {error && <div className="alert error">{error}</div>}
            <button className="button primary full" disabled={loading}>
              <FileUp size={18} />
              {loading ? 'Analysing...' : 'Analyse CV'}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>Analysis result</h2>
            <Sparkles size={20} />
          </div>
          {analysis ? (
            <>
              <div className="score-ring">
                <strong>{analysis.score}</strong>
                <span>out of 100</span>
              </div>
              <h3>Skills detected</h3>
              <div className="badge-row">
                {(analysis.detectedSkills || []).map((skill) => <SkillBadge key={skill}>{skill}</SkillBadge>)}
              </div>
              <h3>Missing skills</h3>
              <div className="badge-row">
                {(analysis.missingSkills || []).map((skill) => <SkillBadge tone="purple" key={skill}>{skill}</SkillBadge>)}
              </div>
              <h3>Strengths</h3>
              <ul className="clean-list">{(analysis.strengths || []).map((item) => <li key={item}>{item}</li>)}</ul>
              <h3>Weaknesses</h3>
              <ul className="clean-list">{(analysis.weaknesses || []).map((item) => <li key={item}>{item}</li>)}</ul>
            </>
          ) : (
            <p>No analysis yet. Paste your CV text and run the analyser.</p>
          )}
        </section>
      </div>

      {analysis && (
        <section className="panel">
          <div className="panel-heading">
            <h2>CV improvement suggestions</h2>
          </div>
          <div className="three-column">
            <div>
              <h3>ATS recommendations</h3>
              <div className="badge-row">
                {(analysis.atsKeywords || []).map((keyword) => <SkillBadge tone="purple" key={keyword}>{keyword}</SkillBadge>)}
              </div>
              <ul className="clean-list">{(analysis.recommendations || []).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h3>Formatting suggestions</h3>
              <ul className="clean-list">{(analysis.formattingSuggestions || []).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h3>Bullet point upgrades</h3>
              <ul className="clean-list">{(analysis.bulletImprovements || [
                'Use action + technology + result for each project bullet.',
                'Add measurable outcomes where possible.',
                'Match keywords from the target job advert naturally.'
              ]).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h3>Professional wording</h3>
              <ul className="clean-list">{(analysis.professionalWording || [
                'Use stronger action verbs such as developed, implemented, analysed, improved, and presented.',
                'Replace vague claims with evidence from projects, coursework, placements, or volunteering.',
                'Tailor wording to the target job title and required skills.'
              ]).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <h2>Analysis history</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>File</th>
                <th>Score</th>
                <th>Skills</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>{item.fileName}</td>
                  <td>{item.score}/100</td>
                  <td>{item.detectedSkills.slice(0, 5).join(', ')}</td>
                  <td>{new Date(item.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
