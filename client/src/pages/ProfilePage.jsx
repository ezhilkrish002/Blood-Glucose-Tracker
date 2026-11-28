import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-text">Profile</h1>
        <p className="mt-1 text-sm text-muted">Your Sweety account details.</p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <dl className="space-y-4">
          <div>
            <dt className="text-sm text-muted">Full name</dt>
            <dd className="mt-1 text-base font-medium text-text">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Email</dt>
            <dd className="mt-1 text-base font-medium text-text">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Role</dt>
            <dd className="mt-1 text-base font-medium text-text">
              {user?.role === 'DOCTOR' ? 'Doctor' : 'Patient'}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Member since</dt>
            <dd className="mt-1 text-base font-medium text-text">
              {user?.createdAt
                ? format(new Date(user.createdAt), 'MMMM d, yyyy')
                : '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-8 border-t border-border pt-5">
          <Button variant="outline" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
}
