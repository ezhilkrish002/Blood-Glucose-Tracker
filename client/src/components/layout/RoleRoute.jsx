import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

export default function RoleRoute({ allow }) {
  const { user, loading, isDoctor } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  const role = user?.role || 'PATIENT';
  if (!allow.includes(role)) {
    return <Navigate to={isDoctor ? '/patients' : '/dashboard'} replace />;
  }

  return <Outlet />;
}
