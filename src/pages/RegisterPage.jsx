import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useToast } from '../context/ToastContext';
import './AuthPages.css';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const { addToast } = useToast();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current.querySelectorAll('.auth-animate'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out', delay: 0.2 });
  }, []);

  const handleRegister = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { addToast('Please fill all fields', 'error'); return; }
    if (form.password !== form.confirm) { addToast('Passwords do not match', 'error'); return; }
    addToast('Account created successfully!', 'success');
    navigate('/account');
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
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Full Name</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Your name" /></div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="your@email.com" /></div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Password</label><input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Min 8 characters" /></div>
            <div className="auth-field auth-animate"><label className="text-muted font-body text-uppercase">Confirm Password</label><input type="password" value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} placeholder="••••••••" /></div>
            <label className="auth-checkbox auth-animate"><input type="checkbox" /><span className="text-muted">I agree to the <a href="#" className="text-accent">Terms</a> and <a href="#" className="text-accent">Privacy Policy</a></span></label>
            <button type="submit" className="auth-submit font-wide text-uppercase interactive auth-animate">CREATE ACCOUNT</button>
            <p className="auth-switch auth-animate text-muted">Already have an account? <Link to="/account/login" className="interactive text-accent">Sign in</Link></p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default RegisterPage;
