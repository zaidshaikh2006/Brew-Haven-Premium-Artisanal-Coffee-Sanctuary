import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage({ adminMode = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState(location.state?.suggestedUsername || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Username and Password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ username: username.trim(), password });
      showToast(res.message || `Welcome, ${res.user.fullName}!`);
      if (res.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid username or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 bg-coffee-950 flex items-center justify-center">
      <div className="w-full max-w-md bg-coffee-900 border border-coffee-800 rounded-2xl p-6 sm:p-8 shadow-2xl premium-glow">
        <div className="text-center mb-6">
          <span className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary mb-3">
            {adminMode ? <ShieldCheck className="h-6 w-6" /> : <LogIn className="h-6 w-6" />}
          </span>
          <h1 className="font-playfair text-3xl font-bold text-stone-100">
            {adminMode ? 'Admin Portal Login' : 'Welcome Back'}
          </h1>
          <p className="text-xs text-stone-400 mt-2">
            {adminMode
              ? 'Sign in with your administrator credentials to open the Roast & Hearth Dashboard.'
              : 'Sign in with your generated username and password.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              className="w-full bg-coffee-950 border border-coffee-800 focus:border-primary rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full bg-coffee-950 border border-coffee-800 focus:border-primary rounded-xl pl-4 pr-11 py-3 text-sm text-stone-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-3 text-stone-400 hover:text-primary"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-light text-coffee-950 font-extrabold text-sm uppercase tracking-wider transition shadow-xl shadow-primary/20 disabled:opacity-50"
          >
            {submitting ? 'Signing In...' : 'Login'}
          </button>

          <div className="pt-3 border-t border-coffee-800 flex flex-col gap-2 text-center text-xs text-stone-400">
            <p>
              New to Roast &amp; Hearth?{' '}
              <Link to="/register" className="text-primary font-bold hover:underline">
                Register here
              </Link>
            </p>
            {!adminMode ? (
              <Link to="/admin/login" className="text-stone-500 hover:text-primary transition">
                Staff / Admin Login
              </Link>
            ) : (
              <Link to="/login" className="text-stone-500 hover:text-primary transition">
                Customer Login
              </Link>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
