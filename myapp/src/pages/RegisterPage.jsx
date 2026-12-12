import { createUserWithEmailAndPassword } from 'firebase/auth';
import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { auth } from '../lib/firebase';

export default function RegisterPage() {
  const { state } = useLocation();

  return (
    <AuthForm
      title="Sign Up"
      submitLabel="Sign Up"
      passwordAutoComplete="new-password"
      onSubmit={(email, password) => createUserWithEmailAndPassword(auth, email, password)}
    >
      Already have an account? <Link to={{ pathname: '/login', state }}>Log in here</Link>
    </AuthForm>
  );
}
