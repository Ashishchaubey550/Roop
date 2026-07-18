import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useToast } from '../context/ToastContext';
import './AuthPages.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { addToast } = useToast();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current.querySelectorAll('.auth-animate'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out', delay: 0.2 });
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) { addToast('Please fill all fields', 'error'); return; }
    addToast('Welcome back!', 'success');
    navigate('/account');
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
          <form className="auth-form" onSubmit={handleLogin}>
            <h1 className="font-wide text-uppercase auth-animate">SIGN IN</h1>
            <p className="text-muted auth-animate">Welcome back. Enter your credentials to continue.</p>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" /></div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></div>
            <div className="auth-form__options auth-animate">
              <label className="auth-checkbox"><input type="checkbox" /><span>Remember me</span></label>
              <a href="#" className="text-muted interactive">Forgot password?</a>
            </div>
            <button type="submit" className="auth-submit font-wide text-uppercase interactive auth-animate">SIGN IN</button>
            <div className="auth-divider auth-animate"><span className="text-muted">OR</span></div>
            <div className="auth-social auth-animate">
              <button type="button" className="auth-social-btn interactive glassmorphism"><span>G</span> Google</button>
              <button type="button" className="auth-social-btn interactive glassmorphism"><span>🍎</span> Apple</button>
            </div>
            <p className="auth-switch auth-animate text-muted">Don't have an account? <Link to="/account/register" className="interactive text-accent">Create one</Link></p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
