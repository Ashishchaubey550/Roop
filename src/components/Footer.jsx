import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useToast } from '../context/ToastContext';
import './Footer.css';

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef(null);
  const ctaRef = useRef(null);
  const [email, setEmail] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(ctaRef.current,
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          scrollTrigger: {
            trigger: ctaRef.current,
            start: "top 90%",
          },
          duration: 1,
          ease: "power3.out"
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email) { addToast('Please enter your email', 'error'); return; }
    addToast('Welcome to the ROOP family! 🚀', 'success');
    setEmail('');
  };

  return (
    <footer className="footer" ref={footerRef}>
      <div className="container-wide">
        {/* Newsletter */}
        <div className="footer__newsletter" ref={ctaRef}>
          <div className="footer__newsletter-text">
            <h2 className="footer__newsletter-title font-wide text-uppercase">JOIN THE UNIVERSE</h2>
            <p className="text-muted">Get 10% off your first order + exclusive access to drops and releases.</p>
          </div>
          <form className="footer__newsletter-form" onSubmit={handleNewsletter}>
            <input type="email" placeholder="YOUR EMAIL ADDRESS" value={email} onChange={e => setEmail(e.target.value)} className="footer__newsletter-input font-body text-uppercase" />
            <button type="submit" className="footer__newsletter-btn font-wide text-uppercase interactive">SUBSCRIBE</button>
          </form>
        </div>

        {/* Footer Grid */}
        <div className="footer__grid">
          <div className="footer__col">
            <h3 className="footer__col-title font-wide text-uppercase">ROOP</h3>
            <p className="footer__col-desc text-muted">
              Premium printed t-shirts for the next generation. Oversize & regular fit, crafted with 220 GSM heavy cotton.
            </p>
            <div className="footer__payment-icons">
              <span className="footer__payment-icon">💳</span>
              <span className="footer__payment-icon">📱</span>
              <span className="footer__payment-icon">🏦</span>
            </div>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-heading font-body text-uppercase">Shop</h4>
            <Link to="/shop" className="footer__link interactive">All Products</Link>
            <Link to="/shop/oversize" className="footer__link interactive">Oversize Fit</Link>
            <Link to="/shop/regular" className="footer__link interactive">Regular Fit</Link>
            <Link to="/shop/special" className="footer__link interactive">Special Editions</Link>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-heading font-body text-uppercase">Help</h4>
            <Link to="/size-guide" className="footer__link interactive">Size Guide</Link>
            <Link to="/shipping" className="footer__link interactive">Shipping Info</Link>
            <Link to="/returns" className="footer__link interactive">Returns & Exchanges</Link>
            <Link to="/search" className="footer__link interactive">Search</Link>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-heading font-body text-uppercase">Account</h4>
            <Link to="/account/login" className="footer__link interactive">Sign In</Link>
            <Link to="/account/register" className="footer__link interactive">Create Account</Link>
            <Link to="/wishlist" className="footer__link interactive">Wishlist</Link>
            <Link to="/cart" className="footer__link interactive">Cart</Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer__bottom">
          <p className="text-muted">&copy; 2026 ROOP. All rights reserved.</p>
          <div className="footer__bottom-links">
            <a href="#" className="footer__link interactive">Privacy Policy</a>
            <a href="#" className="footer__link interactive">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
