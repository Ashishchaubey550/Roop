import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const RegisterPage = () => {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' });
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();
  const { register, loginWithGoogle, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    if (isLoggedIn) navigate('/account');
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current.querySelectorAll('.auth-animate'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out', delay: 0.2 });
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.email || !form.password) { addToast('Please fill all required fields', 'error'); return; }
    if (form.password.length < 8) { addToast('Password must be at least 8 characters', 'error'); return; }
    if (form.password !== form.confirm) { addToast('Passwords do not match', 'error'); return; }
    
    setIsLoading(true);
    const result = await register(form.email, form.password, form.firstName, form.lastName);
    setIsLoading(false);

    if (result.success) {
      addToast('Account created successfully!', 'success');
      navigate('/account');
    } else {
      addToast(result.error || 'Failed to create account.', 'error');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      addToast('Redirecting to Google...', 'info');
      await loginWithGoogle();
    } catch {
      addToast('Google login failed.', 'error');
    }
  };

  return (
    <section className="auth-page" ref={pageRef}>
      <div className="auth-page__layout">
        <div className="auth-page__visual">
          <div className="auth-page__visual-content">
            <h2 className="font-wide text-uppercase auth-animate">ROOP</h2>
            <p className="text-muted auth-animate">Join the next generation of streetwear.</p>
          </div>
        </div>
        <div className="auth-page__form-col">
          <form className="auth-form" onSubmit={handleRegister}>
            <h1 className="font-wide text-uppercase auth-animate">CREATE ACCOUNT</h1>
            <p className="text-muted auth-animate">Join us and get access to exclusive drops and early releases.</p>
            <div className="auth-social auth-animate" style={{marginBottom: '0.5rem'}}>
              <button type="button" className="auth-social-btn interactive glassmorphism" onClick={handleGoogleLogin}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign up with Google
              </button>
            </div>
            <div className="auth-divider auth-animate"><span className="text-muted">OR</span></div>
            <div className="auth-field auth-animate" style={{display: 'flex', gap: '1rem'}}>
              <div style={{flex: 1}}><label className="text-muted font-body text-uppercase">First Name</label><input type="text" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} placeholder="First" /></div>
              <div style={{flex: 1}}><label className="text-muted font-body text-uppercase">Last Name</label><input type="text" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} placeholder="Last" /></div>
            </div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="your@email.com" /></div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Password</label><input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Min 8 characters" /></div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Confirm Password</label><input type="password" value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} placeholder="••••••••" /></div>
            <label className="auth-checkbox auth-animate"><input type="checkbox" required /><span className="text-muted">I agree to the <a href="#" className="text-accent">Terms</a> and <a href="#" className="text-accent">Privacy Policy</a></span></label>
            <button type="submit" disabled={isLoading} className="auth-submit font-wide text-uppercase interactive auth-animate">{isLoading ? 'CREATING...' : 'CREATE ACCOUNT'}</button>
            <p className="auth-switch auth-animate text-muted">Already have an account? <Link to="/account/login" className="interactive text-accent">Sign in</Link></p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default RegisterPage;
