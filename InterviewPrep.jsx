import { MessageSquareText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { interviewApi, jobsApi } from '../services/api.js';

export default function InterviewPrep() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [guide, setGuide] = useState(null);
  const [job, setJob] = useState(null);

  useEffect(() => {
    jobsApi.list().then((data) => {
      setJobs(data.jobs || []);
      if (data.jobs?.[0]) setSelectedJobId(String(data.jobs[0].id));
    });
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    interviewApi.getGuide(selectedJobId).then((data) => {
      setGuide(data.guide);
      setJob(data.job);
    });
  }, [selectedJobId]);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Interview preparation</span>
          <h1>Generate role-specific interview questions</h1>
          <p>Prepare technical and behavioural answers using STAR method guidance.</p>
        </div>
        <label className="inline-select">
          Select job
          <select value={selectedJobId} onChange={(event) => setSelectedJobId(event.target.value)}>
            {jobs.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h2>{job ? `${job.title} at ${job.company}` : 'Interview guide'}</h2>
          <MessageSquareText size={20} />
        </div>
        {guide ? (
          <div className="three-column">
            <div>
              <h3>Technical questions</h3>
              <ol className="clean-list numbered">{guide.technicalQuestions.map((question) => <li key={question}>{question}</li>)}</ol>
            </div>
            <div>
              <h3>Behavioural questions</h3>
              <ol className="clean-list numbered">{guide.behaviouralQuestions.map((question) => <li key={question}>{question}</li>)}</ol>
            </div>
            <div>
              <h3>STAR guidance</h3>
              <ul className="clean-list">{guide.starGuidance.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="note">{guide.exampleAnswerStructure}</p>
            </div>
          </div>
        ) : (
          <p>Loading interview guide...</p>
        )}
      </section>
    </div>
  );
}
