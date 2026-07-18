import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '', city: '', state: '', pincode: '', cardNumber: '', cardExpiry: '', cardCvv: '', cardName: '' });
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
  }, []);

  const updateForm = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (step === 1 && (!form.firstName || !form.email || !form.address || !form.city || !form.pincode)) {
      addToast('Please fill all required fields', 'error'); return;
    }
    if (step < 3) setStep(step + 1);
  };

  const handlePlaceOrder = () => {
    const orderId = 'LNK-' + Date.now().toString(36).toUpperCase();
    clearCart();
    navigate('/order-confirmation', { state: { orderId, total } });
  };

  if (items.length === 0) {
    return (
      <section className="checkout-page" ref={pageRef}>
        <div className="container-wide checkout-page__empty">
          <h2 className="font-wide text-uppercase">NOTHING TO CHECKOUT</h2>
          <p className="text-muted">Add some products to your cart first.</p>
          <Link to="/shop" className="checkout-page__shop-btn font-wide text-uppercase interactive">SHOP NOW →</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page" ref={pageRef}>
      <div className="container-wide">
        <div className="checkout-page__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link> <span className="checkout-page__sep">→</span>
          <Link to="/cart" className="interactive">Cart</Link> <span className="checkout-page__sep">→</span>
          <span>Checkout</span>
        </div>
        <h1 className="checkout-page__title font-wide text-uppercase">CHECKOUT</h1>

        {/* Step Indicator */}
        <div className="checkout-steps">
          {['SHIPPING', 'PAYMENT', 'REVIEW'].map((s, i) => (
            <div key={s} className={`checkout-step ${step > i + 1 ? 'completed' : ''} ${step === i + 1 ? 'active' : ''}`}>
              <div className="checkout-step__num">{step > i + 1 ? '✓' : i + 1}</div>
              <span className="font-body text-uppercase">{s}</span>
            </div>
          ))}
          <div className="checkout-steps__line" style={{ '--progress': `${((step - 1) / 2) * 100}%` }} />
        </div>

        <div className="checkout-page__layout">
          <div className="checkout-page__form">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="checkout-form-section">
                <h3 className="font-wide text-uppercase checkout-form__heading">SHIPPING ADDRESS</h3>
                <div className="checkout-form__grid">
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">First Name *</label><input type="text" value={form.firstName} onChange={e => updateForm('firstName', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">Last Name</label><input type="text" value={form.lastName} onChange={e => updateForm('lastName', e.target.value)} /></div>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Email *</label><input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} /></div>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Phone</label><input type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value)} /></div>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Address *</label><input type="text" value={form.address} onChange={e => updateForm('address', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">City *</label><input type="text" value={form.city} onChange={e => updateForm('city', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">State</label><input type="text" value={form.state} onChange={e => updateForm('state', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">Pincode *</label><input type="text" value={form.pincode} onChange={e => updateForm('pincode', e.target.value)} /></div>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="checkout-form-section">
                <h3 className="font-wide text-uppercase checkout-form__heading">PAYMENT METHOD</h3>
                <div className="checkout-payment-methods">
                  <div className="checkout-payment-card glassmorphism active">
                    <span className="checkout-payment-icon">💳</span>
                    <span className="font-body text-uppercase">Credit / Debit Card</span>
                  </div>
                  <div className="checkout-payment-card glassmorphism">
                    <span className="checkout-payment-icon">📱</span>
                    <span className="font-body text-uppercase">UPI</span>
                  </div>
                  <div className="checkout-payment-card glassmorphism">
                    <span className="checkout-payment-icon">🏦</span>
                    <span className="font-body text-uppercase">Net Banking</span>
                  </div>
                </div>
                <div className="checkout-form__grid" style={{ marginTop: '2rem' }}>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Card Number</label><input type="text" placeholder="1234 5678 9012 3456" value={form.cardNumber} onChange={e => updateForm('cardNumber', e.target.value)} /></div>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Name on Card</label><input type="text" value={form.cardName} onChange={e => updateForm('cardName', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">Expiry</label><input type="text" placeholder="MM/YY" value={form.cardExpiry} onChange={e => updateForm('cardExpiry', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">CVV</label><input type="text" placeholder="•••" value={form.cardCvv} onChange={e => updateForm('cardCvv', e.target.value)} /></div>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="checkout-form-section">
                <h3 className="font-wide text-uppercase checkout-form__heading">ORDER REVIEW</h3>
                <div className="checkout-review">
                  <div className="checkout-review__section">
                    <h4 className="font-body text-uppercase text-muted">Shipping to</h4>
                    <p>{form.firstName} {form.lastName}</p>
                    <p className="text-muted">{form.address}, {form.city} {form.state} - {form.pincode}</p>
                    <p className="text-muted">{form.email}</p>
                  </div>
                  <div className="checkout-review__items">
                    <h4 className="font-body text-uppercase text-muted">Items ({items.length})</h4>
                    {items.map((item, idx) => (
                      <div key={idx} className="checkout-review__item">
                        <div className="checkout-review__item-img"><img src={item.image} alt={item.name} /></div>
                        <div className="checkout-review__item-info">
                          <span className="font-body">{item.name}</span>
                          <span className="text-muted">{item.size} / {item.color} × {item.quantity}</span>
                        </div>
                        <span className="font-wide">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="checkout-nav">
              {step > 1 && <button className="checkout-nav__back font-body text-uppercase interactive" onClick={() => setStep(step - 1)}>← BACK</button>}
              {step < 3 ? (
                <button className="checkout-nav__next font-wide text-uppercase interactive" onClick={handleNext}>CONTINUE →</button>
              ) : (
                <button className="checkout-nav__place font-wide text-uppercase interactive" onClick={handlePlaceOrder}>PLACE ORDER — ₹{total.toLocaleString('en-IN')}</button>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="checkout-page__summary glassmorphism">
            <h3 className="font-wide text-uppercase checkout-summary__title">ORDER SUMMARY</h3>
            {items.map((item, idx) => (
              <div key={idx} className="checkout-summary__item">
                <div className="checkout-summary__item-img"><img src={item.image} alt={item.name} /><span className="checkout-summary__item-qty">{item.quantity}</span></div>
                <div className="checkout-summary__item-info">
                  <span className="font-body">{item.name}</span>
                  <span className="text-muted">{item.size}</span>
                </div>
                <span className="font-wide">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <div className="checkout-summary__totals">
              <div className="checkout-summary__row"><span className="text-muted">Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
              <div className="checkout-summary__row"><span className="text-muted">Shipping</span><span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
              <div className="checkout-summary__row checkout-summary__row--total"><span className="font-wide">TOTAL</span><span className="font-wide">₹{total.toLocaleString('en-IN')}</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CheckoutPage;
