import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, AUTH_ENABLED } from '../services/firebase';

const RequireAuth = ({ children }) => {
  const location = useLocation();
  const [user, setUser] = React.useState(undefined);

  React.useEffect(() => {
    if (!AUTH_ENABLED) {
      setUser({ mock: true });
      return; 
    }
    const unsub = onAuthStateChanged(auth, (u) => setUser(u || null));
    return () => unsub();
  }, []);

  if (user === undefined) return null;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

export default RequireAuth;



