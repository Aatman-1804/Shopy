import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Login() {
  const { currentUser, authLoading, login, signup } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    const result = await (mode === 'signup' ? signup : login)(email, password);
    setError(result.error ?? '');

    if (!result.error) {
      navigate('/', { replace: true });
    }
  }

  function toggleMode() {
    setMode((currentMode) => (currentMode === 'login' ? 'signup' : 'login'));
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setError('');
  }

  if (authLoading) {
    return (
      <p className="p-8 text-center text-sm text-stone-600">
        Checking your session...
      </p>
    );
  }

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  const isSignup = mode === 'signup';

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_12%_15%,rgb(189_100_71_/_12%),transparent_34%),linear-gradient(135deg,#eee8dd,#f8f6f1_52%,#e8eee6)] px-4 py-7">
      <section
        className="w-full max-w-[460px] rounded-2xl border border-[#e4dacb] bg-[#fffdf8] p-7 shadow-[0_24px_70px_rgb(48_45_39_/_12%)] sm:p-10"
        aria-labelledby="auth-title"
      >
        <div className="text-3xl font-extrabold tracking-tight text-[#385342]">
          Shopy<span className="text-[#bd6447]">.</span>
        </div>
        <p className="mb-2 mt-7 text-[11px] font-bold tracking-[1.4px] text-[#8c765f]">
          YOUR EVERYDAY FINDS
        </p>
        <h1
          className="m-0 text-3xl font-bold tracking-tight text-[#302d27] sm:text-[38px]"
          id="auth-title"
        >
          {isSignup ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-2.5 text-[15px] text-[#71695e]">
          {isSignup
            ? 'Sign up to discover products picked for you.'
            : 'Log in to continue shopping.'}
        </p>
        <form className="mt-7 grid gap-2.5" onSubmit={handleSubmit}>
          <label
            className="mt-2 text-sm font-semibold text-[#413d36]"
            htmlFor="auth-email"
          >
            Email address
          </label>
          <input
            className="w-full rounded-lg border border-[#e4dacb] bg-white px-3.5 py-3 text-[15px] text-[#302d27] outline-none focus:border-[#385342] focus:ring-2 focus:ring-[#385342]/15"
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label
            className="mt-2 text-sm font-semibold text-[#413d36]"
            htmlFor="auth-password"
          >
            Password
          </label>
          <div className="relative">
            <input
              className="w-full rounded-lg border border-[#e4dacb] bg-white px-3.5 py-3 pr-16 text-[15px] text-[#302d27] outline-none focus:border-[#385342] focus:ring-2 focus:ring-[#385342]/15"
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              className="absolute inset-y-0 right-3 flex items-center text-sm font-semibold text-[#385342] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#385342]"
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-controls="auth-password"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <p className="text-sm text-[#a63e32]" role="alert">
              {error}
            </p>
          )}
          <button
            className="mt-2.5 rounded-lg bg-[#385342] px-4 py-3 font-bold text-white transition hover:-translate-y-px hover:bg-[#293f31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#385342]"
            type="submit"
          >
            {isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#71695e]">
          {isSignup ? 'Already have an account?' : 'New to Shopy?'}{' '}
          <button
            className="font-bold text-[#385342] hover:underline"
            type="button"
            onClick={toggleMode}
          >
            {isSignup ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </section>
    </main>
  );
}
