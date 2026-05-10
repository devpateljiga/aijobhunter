import {
  BarChart3,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  Home,
  LogOut,
  MessageSquareText,
  PenLine,
  Settings,
  Sparkles,
  UserRoundCheck
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const userLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/cv-generator', label: 'CV Generator', icon: PenLine },
  { to: '/cv-analysis', label: 'CV Analysis', icon: FileText },
  { to: '/jobs', label: 'Jobs', icon: BriefcaseBusiness },
  { to: '/cover-letter', label: 'Cover Letter', icon: PenLine },
  { to: '/interview', label: 'Interview Prep', icon: UserRoundCheck },
  { to: '/applications', label: 'Applications', icon: ClipboardList },
  { to: '/feedback', label: 'Feedback', icon: MessageSquareText },
  { to: '/evaluation', label: 'Evaluation', icon: BarChart3 }
];

const adminLinks = [
  { to: '/admin', label: 'Admin Panel', icon: Settings },
  { to: '/admin/jobs', label: 'Manage Jobs', icon: BriefcaseBusiness }
];

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? [...userLinks, ...adminLinks] : userLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand">
          <Sparkles size={24} />
          <span>AI Career Assistant</span>
        </NavLink>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role === 'admin' ? 'Administrator' : 'Graduate user'}</span>
          </div>
          <button className="icon-button" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
