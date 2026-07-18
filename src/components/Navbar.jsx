import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import CartDrawer from './CartDrawer';
import './Navbar.css';

gsap.registerPlugin(ScrollTrigger);

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const navRef = useRef(null);
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Entrance animation
    gsap.fromTo(navRef.current, 
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, delay: 0.5, ease: "power3.out" }
    );
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <>
      <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`} ref={navRef}>
        <div className="navbar-inner">
          {/* Left — Nav Links */}
          <div className="navbar-left">
            <Link to="/shop" className="nav-link font-body text-uppercase interactive">Shop</Link>
            <Link to="/shop" className="nav-link font-body text-uppercase interactive">Collections</Link>
            <Link to="/#lookbook" className="nav-link font-body text-uppercase interactive">Lookbook</Link>
          </div>

          {/* Center — Logo */}
          <Link to="/" className="navbar-logo font-wide text-uppercase interactive">
            ROOP
          </Link>

          {/* Right — Utils */}
          <div className="navbar-right">
            <Link to="/search" className="nav-link nav-icon font-body text-uppercase interactive">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </Link>
            <Link to="/wishlist" className="nav-link nav-icon font-body text-uppercase interactive">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </Link>
            <Link to="/account" className="nav-link nav-icon font-body text-uppercase interactive">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>
            </Link>
            <button className="nav-link nav-icon cart-trigger font-body text-uppercase interactive" onClick={() => setCartOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </button>
          </div>

          {/* Mobile Toggle */}
          <button 
            className={`menu-toggle interactive ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
          <Link to="/shop" className="mobile-link font-wide text-uppercase" onClick={() => setMenuOpen(false)}>Shop</Link>
          <Link to="/shop" className="mobile-link font-wide text-uppercase" onClick={() => setMenuOpen(false)}>Collections</Link>
          <Link to="/search" className="mobile-link font-wide text-uppercase" onClick={() => setMenuOpen(false)}>Search</Link>
          <Link to="/wishlist" className="mobile-link font-wide text-uppercase" onClick={() => setMenuOpen(false)}>Wishlist</Link>
          <Link to="/account" className="mobile-link font-wide text-uppercase" onClick={() => setMenuOpen(false)}>Account</Link>
          <button className="mobile-link font-wide text-uppercase" onClick={() => { setMenuOpen(false); setCartOpen(true); }}>Cart ({cartCount})</button>
        </div>
      </nav>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};

export default Navbar;
