import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import SkillBadge from '../components/SkillBadge.jsx';
import { jobsApi } from '../services/api.js';

const emptyForm = {
  title: '',
  company: '',
  location: '',
  requiredSkills: '',
  description: '',
  salaryRange: '',
  category: 'Technology'
};

export default function JobsManagement() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    const data = await jobsApi.list();
    setJobs(data.jobs || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      requiredSkills: form.requiredSkills.split(',').map((skill) => skill.trim()).filter(Boolean)
    };
    if (editingId) {
      await jobsApi.update(editingId, payload);
      setMessage('Job updated.');
    } else {
      await jobsApi.create(payload);
      setMessage('Job added.');
    }
    setForm(emptyForm);
    setEditingId(null);
    await load();
  };

  const edit = (job) => {
    setEditingId(job.id);
    setForm({
      title: job.title,
      company: job.company,
      location: job.location,
      requiredSkills: job.requiredSkills.join(', '),
      description: job.description,
      salaryRange: job.salaryRange,
      category: job.category
    });
  };

  const remove = async (id) => {
    await jobsApi.remove(id);
    await load();
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Jobs management</span>
          <h1>Manage sample graduate jobs</h1>
          <p>Add, edit, and delete the sample jobs used by the recommendation engine.</p>
        </div>
      </div>

      <div className="two-column">
        <section className="panel">
          <form className="form-grid" onSubmit={submit}>
            <label>Job title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>Company<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required /></label>
            <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></label>
            <label>Salary range<input value={form.salaryRange} onChange={(e) => setForm({ ...form, salaryRange: e.target.value })} required /></label>
            <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
            <label>Required skills<input value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="React, SQL, Communication" required /></label>
            <label>Description<textarea rows="5" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
            <button className="button primary full">
              {editingId ? <Edit3 size={18} /> : <Plus size={18} />}
              {editingId ? 'Update job' : 'Add job'}
            </button>
            {editingId && <button type="button" className="button secondary full" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel edit</button>}
            {message && <div className="alert success">{message}</div>}
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading"><h2>Current jobs</h2><span>{jobs.length} roles</span></div>
          <div className="stack-list">
            {jobs.map((job) => (
              <article className="admin-job" key={job.id}>
                <div>
                  <strong>{job.title}</strong>
                  <span>{job.company} - {job.location}</span>
                  <div className="badge-row">{job.requiredSkills.slice(0, 5).map((skill) => <SkillBadge key={skill}>{skill}</SkillBadge>)}</div>
                </div>
                <div className="button-row">
                  <button className="icon-button" title="Edit job" onClick={() => edit(job)}><Edit3 size={16} /></button>
                  <button className="icon-button danger" title="Delete job" onClick={() => remove(job.id)}><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
