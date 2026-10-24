import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const { addToast } = useToast();
  const { login, loginWithGoogle, sendPasswordReset, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    if (isLoggedIn) navigate('/account');
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current.querySelectorAll('.auth-animate'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out', delay: 0.2 });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) { addToast('Please fill all fields', 'error'); return; }
    
    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      addToast('Welcome back!', 'success');
      navigate('/account');
    } else {
      addToast(result.error || 'Failed to sign in. Check credentials.', 'error');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      addToast('Redirecting to Google login...', 'info');
      await loginWithGoogle();
    } catch {
      addToast('Google login failed. Please try again.', 'error');
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail) { addToast('Enter your email', 'error'); return; }
    setIsLoading(true);
    const result = await sendPasswordReset(forgotEmail);
    setIsLoading(false);
    if (result.success) {
      addToast('Password reset email sent! Check your inbox.', 'success');
      setShowForgot(false);
    } else {
      addToast(result.error || 'Failed to send reset email.', 'error');
    }
  };

  return (
    <section className="auth-page" ref={pageRef}>
      <div className="auth-page__layout">
        <div className="auth-page__visual">
          <div className="auth-page__visual-content">
            <h2 className="font-wide text-uppercase auth-animate">ROOP</h2>
            <p className="text-muted auth-animate">Premium printed t-shirts for the next generation.</p>
          </div>
        </div>
        <div className="auth-page__form-col">
          {!showForgot ? (
            <form className="auth-form" onSubmit={handleLogin}>
              <h1 className="font-wide text-uppercase auth-animate">SIGN IN</h1>
              <p className="text-muted auth-animate">Welcome back. Enter your credentials to continue.</p>
              <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" /></div>
              <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></div>
              <div className="auth-form__options auth-animate">
                <label className="auth-checkbox"><input type="checkbox" /><span>Remember me</span></label>
                <button type="button" className="text-muted interactive auth-forgot-btn" onClick={() => setShowForgot(true)}>Forgot password?</button>
              </div>
              <button type="submit" disabled={isLoading} className="auth-submit font-wide text-uppercase interactive auth-animate">{isLoading ? 'SIGNING IN...' : 'SIGN IN'}</button>
              <div className="auth-divider auth-animate"><span className="text-muted">OR</span></div>
              <div className="auth-social auth-animate">
                <button type="button" className="auth-social-btn interactive glassmorphism" onClick={handleGoogleLogin}>
                  <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                  Continue with Google
                </button>
              </div>
              <p className="auth-switch auth-animate text-muted">Don't have an account? <Link to="/account/register" className="interactive text-accent">Create one</Link></p>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleForgotPassword}>
              <h1 className="font-wide text-uppercase auth-animate">RESET PASSWORD</h1>
              <p className="text-muted auth-animate">Enter your email and we'll send you a reset link.</p>
              <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Email</label><input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="your@email.com" /></div>
              <button type="submit" disabled={isLoading} className="auth-submit font-wide text-uppercase interactive auth-animate">{isLoading ? 'SENDING...' : 'SEND RESET LINK'}</button>
              <p className="auth-switch auth-animate text-muted"><button type="button" className="interactive text-accent" style={{background:'none',border:'none',cursor:'pointer',color:'inherit',fontFamily:'inherit',fontSize:'inherit'}} onClick={() => setShowForgot(false)}>← Back to Sign In</button></p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
