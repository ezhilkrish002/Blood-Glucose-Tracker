import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListOrdered,
  BarChart3,
  UserRound,
  LogOut,
  Droplets,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const patientLinks = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/readings', label: 'My Readings', icon: ListOrdered },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

const doctorLinks = [
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export default function Sidebar({ onNavigate }) {
  const { logout, isDoctor } = useAuth();
  const links = isDoctor ? doctorLinks : patientLinks;

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
          <Droplets size={18} />
        </div>
        <div>
          <p className="font-display text-lg font-semibold leading-none text-text">Sweety</p>
          <p className="mt-1 text-[11px] text-muted">
            {isDoctor ? 'Doctor Portal' : 'Glucose Tracker'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-secondary/60 text-text'
                  : 'text-muted hover:bg-background hover:text-text'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={async () => {
            await logout();
            onNavigate?.();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-background hover:text-danger"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
