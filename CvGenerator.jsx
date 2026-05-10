import { Copy, Download, FileText } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function lines(value) {
  return String(value || '').split('\n').map((line) => line.trim()).filter(Boolean);
}

function skills(value) {
  return String(value || '').split(',').map((skill) => skill.trim()).filter(Boolean);
}

function bullets(items) {
  return items.map((item) => `- ${item}`).join('\n');
}

export default function CvGenerator() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || 'Graduate Demo Student',
    email: user?.email || 'student@example.com',
    phone: '07123 456789',
    location: 'London, UK',
    targetRole: 'Junior Software Developer',
    profile: 'Motivated Computer Science graduate with practical experience building responsive web applications, REST APIs, and database-backed systems.',
    skills: 'JavaScript, React, Node.js, Express, SQL, HTML, CSS, Git, teamwork, communication, problem solving',
    education: 'BSc Computer Science, Final Year Student\nFinal year project: AI-Powered Career Assistant Web Application for Graduates',
    projects: 'AI Career Assistant Web Application - Developed a React and Express prototype with SQLite storage, authentication, CV analysis, job matching, cover letter generation, interview preparation, and admin evaluation dashboards.\nPortfolio Website - Created a responsive frontend using HTML, CSS, and JavaScript to present university projects and technical skills.',
    experience: 'University Team Project - Collaborated in an agile team, documented technical decisions, presented progress to supervisors, and improved the user interface based on feedback.\nCustomer Service / Part-Time Work - Communicated with customers, handled tasks under time pressure, and developed reliability and teamwork skills.',
    certifications: 'Completed online learning in React, SQL, and web accessibility.\nPresented final year project progress during supervisor meetings.'
  });
  const [generatedCv, setGeneratedCv] = useState('');
  const [message, setMessage] = useState('');

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const generate = () => `${form.name}
${form.email} | ${form.phone || 'Phone available on request'} | ${form.location || 'United Kingdom'}
Target Role: ${form.targetRole}

PROFILE
${form.profile}

KEY SKILLS
${skills(form.skills).join(' | ')}

EDUCATION
${bullets(lines(form.education))}

PROJECTS
${bullets(lines(form.projects))}

EXPERIENCE
${bullets(lines(form.experience))}

CERTIFICATIONS AND ACHIEVEMENTS
${bullets(lines(form.certifications))}

ADDITIONAL INFORMATION
- Available for graduate-level opportunities in ${form.targetRole}.
- Strong interest in continuous learning, teamwork, communication, and practical problem solving.`;

  const handleSubmit = (event) => {
    event.preventDefault();
    setGeneratedCv(generate());
    setMessage('CV generated.');
  };

  const copy = async () => {
    const cv = generatedCv || generate();
    await navigator.clipboard.writeText(cv);
    setMessage('Generated CV copied.');
  };

  const download = () => {
    const cv = generatedCv || generate();
    const blob = new Blob([cv], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'generated-graduate-cv.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const useInAnalyser = () => {
    const cv = generatedCv || generate();
    localStorage.setItem('generatedCvText', cv);
    navigate('/cv-analysis');
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Built-in CV generator</span>
          <h1>Create an ATS-friendly graduate CV</h1>
          <p>Generate a structured CV from profile, education, skills, projects, experience, and achievements.</p>
        </div>
      </div>

      <div className="two-column">
        <section className="panel">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>Full name<input value={form.name} onChange={(e) => update('name', e.target.value)} required /></label>
            <label>Email<input value={form.email} onChange={(e) => update('email', e.target.value)} required /></label>
            <label>Phone<input value={form.phone} onChange={(e) => update('phone', e.target.value)} /></label>
            <label>Location<input value={form.location} onChange={(e) => update('location', e.target.value)} /></label>
            <label>Target role<input value={form.targetRole} onChange={(e) => update('targetRole', e.target.value)} required /></label>
            <label>Professional profile<textarea rows="4" value={form.profile} onChange={(e) => update('profile', e.target.value)} /></label>
            <label>Skills<textarea rows="3" value={form.skills} onChange={(e) => update('skills', e.target.value)} /></label>
            <label>Education<textarea rows="4" value={form.education} onChange={(e) => update('education', e.target.value)} /></label>
            <label>Projects<textarea rows="6" value={form.projects} onChange={(e) => update('projects', e.target.value)} /></label>
            <label>Experience<textarea rows="5" value={form.experience} onChange={(e) => update('experience', e.target.value)} /></label>
            <label>Certifications or achievements<textarea rows="3" value={form.certifications} onChange={(e) => update('certifications', e.target.value)} /></label>
            <button className="button primary full"><FileText size={18} /> Generate CV</button>
          </form>
        </section>

        <section className="panel letter-panel">
          <div className="panel-heading">
            <h2>Generated CV</h2>
            <div className="button-row">
              <button className="icon-button" title="Copy CV" onClick={copy}><Copy size={18} /></button>
              <button className="icon-button" title="Download TXT" onClick={download}><Download size={18} /></button>
            </div>
          </div>
          {message && <div className="alert success">{message}</div>}
          <pre className="letter-output">{generatedCv || 'Generated CV will appear here.'}</pre>
          <button className="button primary full" onClick={useInAnalyser}>Use in CV analyser</button>
        </section>
      </div>
    </div>
  );
}
