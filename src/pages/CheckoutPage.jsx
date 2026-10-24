import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../services/orderService';
import { getUserAddresses } from '../services/addressService';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isPlacing, setIsPlacing] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', state: '', pincode: '',
  });
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  // Load saved addresses
  useEffect(() => {
    if (user?._id) {
      getUserAddresses(user._id).then(addrs => {
        setSavedAddresses(addrs);
        const defaultAddr = addrs.find(a => a.isDefault) || addrs[0];
        if (defaultAddr) {
          selectAddress(defaultAddr);
        }
      });
    }
  }, [user]);

  const selectAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setForm(prev => ({
      ...prev,
      firstName: addr.firstName || prev.firstName,
      lastName: addr.lastName || prev.lastName,
      phone: addr.phone || prev.phone,
      address: addr.address || prev.address,
      city: addr.city || prev.city,
      state: addr.state || prev.state,
      pincode: addr.pincode || prev.pincode,
    }));
  };

  // Pre-fill form with user data
  useEffect(() => {
    if (user) {
      const name = user.profile?.nickname || '';
      const parts = name.split(' ');
      setForm(prev => ({
        ...prev,
        firstName: parts[0] || prev.firstName,
        lastName: parts.slice(1).join(' ') || prev.lastName,
        email: user.loginEmail || prev.email,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
  }, []);

  const updateForm = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (step === 1) {
      if (!form.firstName || !form.email || !form.address || !form.city || !form.pincode) {
        addToast('Please fill all required fields', 'error'); return;
      }
      if (!form.phone) {
        addToast('Phone number is required for delivery', 'error'); return;
      }
    }
    if (step < 3) setStep(step + 1);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      addToast('Please sign in to place an order', 'error');
      navigate('/account/login');
      return;
    }

    setIsPlacing(true);

    try {
      const orderResult = await createOrder({
        userId: user._id,
        userEmail: user.loginEmail || form.email,
        userName: `${form.firstName} ${form.lastName}`.trim(),
        items: items.map(item => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          image: item.image,
        })),
        subtotal,
        shipping,
        totalAmount: total,
        shippingAddress: {
          firstName: form.firstName,
          lastName: form.lastName,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
        phone: form.phone,
        paymentMethod,
      });

      clearCart();
      addToast('Order placed successfully!', 'success');
      navigate('/order-confirmation', {
        state: {
          orderId: orderResult.orderId,
          total,
          paymentMethod,
          email: form.email,
          items: items,
        }
      });
    } catch (error) {
      console.error('Order failed:', error);
      addToast('Failed to place order. Please try again.', 'error');
    } finally {
      setIsPlacing(false);
    }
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
        {/* Login prompt */}
        {!user && (
          <div className="checkout-login-prompt glassmorphism" style={{padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span className="text-muted">Sign in for a faster checkout experience</span>
            <Link to="/account/login" className="interactive text-accent font-body text-uppercase" style={{textDecoration: 'underline'}}>SIGN IN →</Link>
          </div>
        )}

        {/* Stepper */}
        <div className="checkout-stepper">
          {['SHIPPING', 'PAYMENT', 'REVIEW'].map((label, i) => (
            <div key={i} className={`checkout-step ${step > i + 1 ? 'completed' : ''} ${step === i + 1 ? 'active' : ''}`}>
              <div className="checkout-step__number">{step > i + 1 ? '✓' : i + 1}</div>
              <span className="font-body text-uppercase">{label}</span>
            </div>
          ))}
        </div>

        <div className="checkout-page__layout">
          <div className="checkout-page__main">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="checkout-form-section">
                <h3 className="font-wide text-uppercase checkout-form__heading">SHIPPING ADDRESS</h3>
                {savedAddresses.length > 0 && (
                  <div style={{display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap"}}>
                    {savedAddresses.map(addr => (
                      <div key={addr._id} onClick={() => selectAddress(addr)} style={{padding: "0.75rem 1rem", borderRadius: "8px", border: selectedAddressId === addr._id ? "2px solid var(--color-accent, #d4a853)" : "1px solid rgba(255,255,255,0.1)", background: selectedAddressId === addr._id ? "rgba(212,168,83,0.08)" : "rgba(255,255,255,0.03)", cursor: "pointer", minWidth: "200px", flex: "1", maxWidth: "280px"}}>
                        <div style={{display: "flex", gap: "0.4rem", alignItems: "center", marginBottom: "0.3rem"}}>
                          <span style={{fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase"}}>{addr.label === "Home" ? "🏠" : addr.label === "Work" ? "💼" : "📍"} {addr.label}</span>
                          {addr.isDefault && <span style={{fontSize: "0.6rem", background: "var(--color-accent)", color: "#000", padding: "0.05rem 0.3rem", borderRadius: "3px", fontWeight: 700}}>DEFAULT</span>}
                        </div>
                        <p style={{margin: 0, fontSize: "0.8rem"}}>{addr.firstName}</p>
                        <p className="text-muted" style={{margin: 0, fontSize: "0.75rem"}}>{addr.address}, {addr.city} - {addr.pincode}</p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="checkout-form__grid">
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">First Name *</label><input type="text" value={form.firstName} onChange={e => updateForm('firstName', e.target.value)} /></div>
                  <div className="checkout-field"><label className="text-muted font-body text-uppercase">Last Name</label><input type="text" value={form.lastName} onChange={e => updateForm('lastName', e.target.value)} /></div>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Email *</label><input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} /></div>
                  <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Phone *</label><input type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value)} placeholder="+91 9876543210" /></div>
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
                  <div
                    className={`checkout-payment-card glassmorphism ${paymentMethod === 'cod' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('cod')}
                    style={{cursor: 'pointer'}}
                  >
                    <span className="checkout-payment-icon">💰</span>
                    <div>
                      <span className="font-body text-uppercase">Cash on Delivery</span>
                      <p className="text-muted" style={{fontSize: '0.8rem', margin: '0.25rem 0 0'}}>Pay when you receive your order</p>
                    </div>
                  </div>
                  <div
                    className={`checkout-payment-card glassmorphism ${paymentMethod === 'online' ? 'active' : ''}`}
                    onClick={() => {
                      setPaymentMethod('online');
                      addToast('Online payment coming soon! Use COD for now.', 'info');
                      setPaymentMethod('cod');
                    }}
                    style={{cursor: 'pointer', opacity: 0.5}}
                  >
                    <span className="checkout-payment-icon">💳</span>
                    <div>
                      <span className="font-body text-uppercase">Pay Online</span>
                      <p className="text-muted" style={{fontSize: '0.8rem', margin: '0.25rem 0 0'}}>UPI / Card / Net Banking (Coming Soon)</p>
                    </div>
                  </div>
                </div>
                {paymentMethod === 'cod' && (
                  <div className="glassmorphism" style={{padding: '1rem', marginTop: '1.5rem', borderLeft: '3px solid var(--color-accent, #d4a853)'}}>
                    <p className="text-muted" style={{fontSize: '0.9rem', margin: 0}}>
                      💡 Pay ₹{total.toLocaleString('en-IN')} cash to the delivery agent when you receive your order. No extra charges.
                    </p>
                  </div>
                )}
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
                    <p className="text-muted">{form.email} • {form.phone}</p>
                  </div>
                  <div className="checkout-review__section">
                    <h4 className="font-body text-uppercase text-muted">Payment</h4>
                    <p>{paymentMethod === 'cod' ? '💰 Cash on Delivery' : '💳 Online Payment'}</p>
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
                        <span className="font-wide">₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}</span>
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
                <button
                  className="checkout-nav__place font-wide text-uppercase interactive"
                  onClick={handlePlaceOrder}
                  disabled={isPlacing}
                >
                  {isPlacing ? 'PLACING ORDER...' : `PLACE ORDER — ₹${total.toLocaleString('en-IN')}`}
                </button>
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
                <span className="font-wide">₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}</span>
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
