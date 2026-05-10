import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Applications from './pages/Applications.jsx';
import CoverLetter from './pages/CoverLetter.jsx';
import CvGenerator from './pages/CvGenerator.jsx';
import CvAnalysis from './pages/CvAnalysis.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Evaluation from './pages/Evaluation.jsx';
import Feedback from './pages/Feedback.jsx';
import InterviewPrep from './pages/InterviewPrep.jsx';
import Jobs from './pages/Jobs.jsx';
import JobsManagement from './pages/JobsManagement.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cv-generator" element={<CvGenerator />} />
          <Route path="/cv-analysis" element={<CvAnalysis />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/cover-letter" element={<CoverLetter />} />
          <Route path="/interview" element={<InterviewPrep />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/evaluation" element={<Evaluation />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute adminOnly />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/jobs" element={<JobsManagement />} />
        </Route>
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
