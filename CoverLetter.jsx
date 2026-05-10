import { Copy, Download, PenLine } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { coverLetterApi } from '../services/api.js';

export default function CoverLetter() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    jobTitle: 'Junior Software Developer',
    companyName: 'BrightPath Digital',
    keySkills: 'JavaScript, React, SQL, teamwork, communication',
    experienceSummary: 'a final year Computer Science project, React web development, SQL database work, and collaborative coursework'
  });
  const [coverLetter, setCoverLetter] = useState('');
  const [message, setMessage] = useState('');

  const generate = async (event) => {
    event.preventDefault();
    setMessage('');
    const data = await coverLetterApi.generate(form);
    setCoverLetter(data.coverLetter);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(coverLetter);
    setMessage('Cover letter copied to clipboard.');
  };

  const download = () => {
    const blob = new Blob([coverLetter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cover-letter.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Cover letter generator</span>
          <h1>Generate a graduate cover letter</h1>
          <p>Use template-based AI-style generation with dynamic role, company, skills, and experience details.</p>
        </div>
      </div>

      <div className="two-column">
        <section className="panel">
          <form className="form-grid" onSubmit={generate}>
            {[
              ['name', 'Your name'],
              ['jobTitle', 'Job title'],
              ['companyName', 'Company name'],
              ['keySkills', 'Key skills']
            ].map(([field, label]) => (
              <label key={field}>
                {label}
                <input value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} required />
              </label>
            ))}
            <label>
              Experience summary
              <textarea rows="6" value={form.experienceSummary} onChange={(event) => setForm({ ...form, experienceSummary: event.target.value })} required />
            </label>
            <button className="button primary full">
              <PenLine size={18} />
              Generate cover letter
            </button>
          </form>
        </section>

        <section className="panel letter-panel">
          <div className="panel-heading">
            <h2>Generated letter</h2>
            <div className="button-row">
              <button className="icon-button" title="Copy text" onClick={copy} disabled={!coverLetter}><Copy size={18} /></button>
              <button className="icon-button" title="Download TXT" onClick={download} disabled={!coverLetter}><Download size={18} /></button>
            </div>
          </div>
          {message && <div className="alert success">{message}</div>}
          <pre className="letter-output">{coverLetter || 'Generated cover letter will appear here.'}</pre>
        </section>
      </div>
    </div>
  );
}
