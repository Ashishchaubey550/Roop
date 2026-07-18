import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import './OrderConfirmPage.css';

const OrderConfirmPage = () => {
  const { state } = useLocation();
  const pageRef = useRef(null);
  const checkRef = useRef(null);

  const orderId = state?.orderId || 'LNK-XXXXX';
  const total = state?.total || 0;

  useEffect(() => {
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(pageRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 });
      gsap.fromTo(checkRef.current, { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1, 0.5)', delay: 0.3 });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="order-confirm" ref={pageRef}>
      <div className="container-wide order-confirm__inner">
        <div className="order-confirm__check" ref={checkRef}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h1 className="font-wide text-uppercase order-confirm__title">ORDER CONFIRMED</h1>
        <p className="text-muted order-confirm__sub">Thank you for your order! We'll send you a confirmation email shortly.</p>
        <div className="order-confirm__details glassmorphism">
          <div className="order-confirm__row"><span className="text-muted">Order ID</span><span className="font-wide">{orderId}</span></div>
          {total > 0 && <div className="order-confirm__row"><span className="text-muted">Total</span><span className="font-wide text-accent">₹{total.toLocaleString('en-IN')}</span></div>}
          <div className="order-confirm__row"><span className="text-muted">Estimated Delivery</span><span>5-7 Business Days</span></div>
        </div>
        <div className="order-confirm__actions">
          <Link to="/shop" className="order-confirm__btn order-confirm__btn--primary font-wide text-uppercase interactive">CONTINUE SHOPPING</Link>
          <Link to="/" className="order-confirm__btn order-confirm__btn--secondary font-wide text-uppercase interactive">BACK TO HOME</Link>
        </div>
      </div>
    </section>
  );
};

export default OrderConfirmPage;
