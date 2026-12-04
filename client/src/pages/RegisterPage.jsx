import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('All registration fields are mandatory.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      showToast(
        `Registration successful! Welcome ${res.user.fullName} — your username is @${res.generatedUsername}`
      );
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 bg-coffee-950 flex items-center justify-center">
      <div className="w-full max-w-md bg-coffee-900 border border-coffee-800 rounded-2xl p-6 sm:p-8 shadow-2xl premium-glow">
        <div className="text-center mb-6">
          <span className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary mb-3">
            <UserPlus className="h-6 w-6" />
          </span>
          <h1 className="font-playfair text-3xl font-bold text-stone-100">
            Create Your Account
          </h1>
          <p className="text-xs text-stone-400 mt-2">
            Enter your details to register. If your email is already registered, you will be notified.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs space-y-2">
              <p>{error}</p>
              {error.toLowerCase().includes('already registered') && (
                <Link
                  to="/login"
                  className="inline-block text-primary font-bold underline"
                >
                  Go to Login
                </Link>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full bg-coffee-950 border border-coffee-800 focus:border-primary rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-coffee-950 border border-coffee-800 focus:border-primary rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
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

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-coffee-950 border border-coffee-800 focus:border-primary rounded-xl pl-4 pr-11 py-3 text-sm text-stone-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="absolute right-3 top-3 text-stone-400 hover:text-primary"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-light text-coffee-950 font-extrabold text-sm uppercase tracking-wider transition shadow-xl shadow-primary/20 disabled:opacity-50"
          >
            {submitting ? 'Creating Account...' : 'Register'}
          </button>

          <p className="text-center text-xs text-stone-400 pt-2">
            Already registered?{' '}
            <Link to="/login" className="text-primary font-bold hover:underline">
              Log in here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
