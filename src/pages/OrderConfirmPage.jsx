import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import './OrderConfirmPage.css';

const OrderConfirmPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const checkRef = useRef(null);

  const orderId = state?.orderId || 'ROOP-XXXXX';
  const total = state?.total || 0;
  const paymentMethod = state?.paymentMethod || 'cod';
  const email = state?.email || '';
  const orderItems = state?.items || [];

  useEffect(() => {
    if (!state) {
      navigate('/shop');
      return;
    }
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(pageRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 });
      gsap.fromTo(checkRef.current, { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1, 0.5)', delay: 0.3 });
      gsap.fromTo('.order-confirm__detail-row', { x: -20, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.1, delay: 0.6, duration: 0.5, ease: 'power2.out' });
    }, pageRef);
    return () => ctx.revert();
  }, [state, navigate]);

  return (
    <section className="order-confirm" ref={pageRef}>
      <div className="container-wide order-confirm__inner">
        <div className="order-confirm__check" ref={checkRef}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h1 className="font-wide text-uppercase order-confirm__title">ORDER CONFIRMED!</h1>
        <p className="text-muted order-confirm__sub">
          Thank you for your order! {email && `A confirmation will be sent to ${email}.`}
        </p>

        <div className="order-confirm__details glassmorphism">
          <div className="order-confirm__row order-confirm__detail-row">
            <span className="text-muted">Order ID</span>
            <span className="font-wide">{orderId}</span>
          </div>
          <div className="order-confirm__row order-confirm__detail-row">
            <span className="text-muted">Total</span>
            <span className="font-wide text-accent">₹{total.toLocaleString('en-IN')}</span>
          </div>
          <div className="order-confirm__row order-confirm__detail-row">
            <span className="text-muted">Payment</span>
            <span>{paymentMethod === 'cod' ? '💰 Cash on Delivery' : '💳 Online'}</span>
          </div>
          <div className="order-confirm__row order-confirm__detail-row">
            <span className="text-muted">Status</span>
            <span style={{color: '#34d399'}}>✓ Confirmed</span>
          </div>
          <div className="order-confirm__row order-confirm__detail-row">
            <span className="text-muted">Estimated Delivery</span>
            <span>5-7 Business Days</span>
          </div>
        </div>

        {/* Order Items */}
        {orderItems.length > 0 && (
          <div className="order-confirm__items glassmorphism" style={{marginTop: '1.5rem', padding: '1.5rem'}}>
            <h3 className="font-body text-uppercase text-muted" style={{marginBottom: '1rem', fontSize: '0.85rem', letterSpacing: '0.1em'}}>Items Ordered</h3>
            {orderItems.map((item, idx) => (
              <div key={idx} style={{display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 0', borderBottom: idx < orderItems.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none'}}>
                <img src={item.image} alt={item.name} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px'}} />
                <div style={{flex: 1}}>
                  <p className="font-body" style={{margin: 0}}>{item.name}</p>
                  <p className="text-muted" style={{margin: 0, fontSize: '0.8rem'}}>{item.size} / {item.color} × {item.quantity}</p>
                </div>
                <span className="font-wide">₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}

        <div className="order-confirm__actions">
          <Link to="/account" className="order-confirm__btn order-confirm__btn--primary font-wide text-uppercase interactive">VIEW MY ORDERS</Link>
          <Link to="/shop" className="order-confirm__btn order-confirm__btn--secondary font-wide text-uppercase interactive">CONTINUE SHOPPING</Link>
        </div>
      </div>
    </section>
  );
};

export default OrderConfirmPage;
