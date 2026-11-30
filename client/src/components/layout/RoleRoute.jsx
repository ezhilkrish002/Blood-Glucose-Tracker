import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PageLoader from '../common/PageLoader';

export default function RoleRoute({ allow }) {
  const { user, loading, isDoctor } = useAuth();

  if (loading) {
    return <PageLoader label="Loading..." fullScreen />;
  }

  const role = user?.role || 'PATIENT';
  if (!allow.includes(role)) {
    return <Navigate to={isDoctor ? '/patients' : '/dashboard'} replace />;
  }

  return <Outlet />;
}
