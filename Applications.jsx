import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { applicationsApi } from '../services/api.js';

const statuses = ['Saved', 'Applied', 'Interview', 'Rejected', 'Offer'];

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState({ jobTitle: '', company: '', dateApplied: today(), status: 'Saved', notes: '' });
  const [message, setMessage] = useState('');

  const load = async () => {
    const data = await applicationsApi.list();
    setApplications(data.applications || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    await applicationsApi.create(form);
    setForm({ jobTitle: '', company: '', dateApplied: today(), status: 'Saved', notes: '' });
    setMessage('Application added.');
    await load();
  };

  const updateStatus = async (application, status) => {
    await applicationsApi.update(application.id, { status });
    await load();
  };

  const remove = async (id) => {
    await applicationsApi.remove(id);
    await load();
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Application tracker</span>
          <h1>Track graduate job applications</h1>
          <p>Save target roles, monitor progress, and keep interview notes in one place.</p>
        </div>
      </div>

      <div className="two-column">
        <section className="panel">
          <form className="form-grid" onSubmit={submit}>
            <label>
              Job title
              <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} required />
            </label>
            <label>
              Company
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
            </label>
            <label>
              Date applied
              <input type="date" value={form.dateApplied} onChange={(e) => setForm({ ...form, dateApplied: e.target.value })} required />
            </label>
            <label>
              Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>
              Notes
              <textarea rows="5" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </label>
            <button className="button primary full">Add application</button>
            {message && <div className="alert success">{message}</div>}
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>Applications</h2>
            <span>{applications.length} saved</span>
          </div>
          <div className="stack-list">
            {applications.map((application) => (
              <article className="tracker-item" key={application.id}>
                <div>
                  <strong>{application.jobTitle}</strong>
                  <span>{application.company} - {application.dateApplied}</span>
                  {application.notes && <p>{application.notes}</p>}
                </div>
                <div className="tracker-actions">
                  <select value={application.status} onChange={(e) => updateStatus(application, e.target.value)}>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <button className="icon-button danger" title="Delete application" onClick={() => remove(application.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
            {!applications.length && <p>No applications added yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
