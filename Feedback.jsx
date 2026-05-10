import { useEffect, useState } from 'react';
import { feedbackApi } from '../services/api.js';

const ratingFields = [
  ['cvUsefulness', 'CV analysis usefulness'],
  ['recommendationAccuracy', 'Job recommendation accuracy'],
  ['coverLetterUsefulness', 'Cover letter usefulness'],
  ['overallExperience', 'Overall system experience']
];

export default function Feedback() {
  const [form, setForm] = useState({
    cvUsefulness: 5,
    recommendationAccuracy: 5,
    coverLetterUsefulness: 5,
    overallExperience: 5,
    comments: ''
  });
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');

  const load = async () => {
    const data = await feedbackApi.mine();
    setItems(data.feedback || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    await feedbackApi.create(form);
    setForm({ ...form, comments: '' });
    setMessage('Feedback submitted. Thank you.');
    await load();
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Feedback</span>
          <h1>Evaluate the career assistant</h1>
          <p>Ratings are stored in SQLite and used for project evaluation metrics.</p>
        </div>
      </div>

      <div className="two-column">
        <section className="panel">
          <form className="form-grid" onSubmit={submit}>
            {ratingFields.map(([field, label]) => (
              <label key={field}>
                {label}
                <select value={form[field]} onChange={(e) => setForm({ ...form, [field]: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            ))}
            <label>
              Comments
              <textarea rows="5" value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} />
            </label>
            <button className="button primary full">Submit feedback</button>
            {message && <div className="alert success">{message}</div>}
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>Your submitted feedback</h2>
          </div>
          <div className="stack-list">
            {items.map((item) => (
              <article className="feedback-item" key={item.id}>
                <strong>Overall: {item.overallExperience}/5</strong>
                <span>CV {item.cvUsefulness}/5 - Jobs {item.recommendationAccuracy}/5 - Letter {item.coverLetterUsefulness}/5</span>
                {item.comments && <p>{item.comments}</p>}
              </article>
            ))}
            {!items.length && <p>No feedback submitted yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
