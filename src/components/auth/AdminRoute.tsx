import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ReactNode } from 'react';

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { user, loading, checkTokenExpiration } = useAuth();
  
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-100">
        <div className="text-primary-500 animate-pulse text-2xl font-semibold">
          Loading...
        </div>
      </div>
    );
  }
  
  // Check if user is authenticated, token is valid, and user is admin
  if (!user || !checkTokenExpiration() || user.role !== 'admin') {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
};

export default AdminRoute;