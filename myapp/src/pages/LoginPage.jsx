import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { auth } from '../lib/firebase';

export default function LoginPage() {
  const { state } = useLocation();

  return (
    <AuthForm
      title="Sign In"
      submitLabel="Sign In"
      passwordAutoComplete="current-password"
      onSubmit={(email, password) => signInWithEmailAndPassword(auth, email, password)}
      onResetPassword={(email) => sendPasswordResetEmail(auth, email)}
    >
      Want to become a member? <Link to={{ pathname: '/register', state }}>Sign Up</Link>
    </AuthForm>
  );
}
