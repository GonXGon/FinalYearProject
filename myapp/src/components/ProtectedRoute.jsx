import { Redirect, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

export default function ProtectedRoute({ component: Component, ...rest }) {
  const { user, loading } = useAuth();

  return (
    <Route
      {...rest}
      render={(props) => {
        if (loading) return <Loader />;
        if (!user) return <Redirect to={{ pathname: '/login', state: { from: props.location } }} />;
        return <Component {...props} />;
      }}
    />
  );
}
