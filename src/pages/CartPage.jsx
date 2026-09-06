import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import './CartPage.css';

const CartPage = () => {
  const { items, removeFromCart, updateQuantity, clearCart, subtotal, shipping, total } = useCart();
  const { addToast } = useToast();
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    if (!pageRef.current) return;
    gsap.fromTo(pageRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
  }, []);

  const handlePromo = () => {
    if (promoCode.toUpperCase() === 'ZEN10') {
      setPromoApplied(true);
      addToast('Promo code applied! 10% discount', 'success');
    } else {
      addToast('Invalid promo code', 'error');
    }
  };

  const discountAmount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const finalTotal = total - discountAmount;

  if (items.length === 0) {
    return (
      <section className="cart-page" ref={pageRef}>
        <div className="container-wide cart-page__empty">
          <span className="cart-page__empty-icon">✦</span>
          <h1 className="font-wide text-uppercase">YOUR CART IS EMPTY</h1>
          <p className="text-muted">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/shop" className="cart-page__shop-btn font-wide text-uppercase interactive">EXPLORE SHOP →</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page" ref={pageRef}>
      <div className="container-wide">
        <div className="cart-page__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link> <span className="cart-page__sep">→</span> <span>Cart</span>
        </div>
        <h1 className="cart-page__title font-wide text-uppercase">YOUR CART</h1>

        <div className="cart-page__layout">
          {/* Items */}
          <div className="cart-page__items">
            <div className="cart-page__items-header">
              <span className="text-muted font-body text-uppercase">Product</span>
              <span className="text-muted font-body text-uppercase">Quantity</span>
              <span className="text-muted font-body text-uppercase">Total</span>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="cart-page__item">
                <div className="cart-page__item-product">
                  <div className="cart-page__item-img"><img src={item.image} alt={item.name} /></div>
                  <div className="cart-page__item-details">
                    <h3 className="font-body">{item.name}</h3>
                    <p className="text-muted">{item.size} / {item.color}</p>
                    <span className="cart-page__item-unit-price text-muted">₹{(item.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="cart-page__item-qty">
                  <div className="cart-page__qty-control">
                    <button className="interactive" onClick={() => updateQuantity(idx, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button className="interactive" onClick={() => updateQuantity(idx, item.quantity + 1)}>+</button>
                  </div>
                  <button className="cart-page__remove-btn interactive text-muted" onClick={() => { removeFromCart(idx); addToast('Item removed'); }}>Remove</button>
                </div>
                <div className="cart-page__item-total">
                  <span className="font-wide">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
            <button className="cart-page__clear-btn interactive text-muted font-body text-uppercase" onClick={() => { clearCart(); addToast('Cart cleared'); }}>CLEAR CART</button>
          </div>

          {/* Summary */}
          <div className="cart-page__summary glassmorphism">
            <h3 className="font-wide text-uppercase cart-page__summary-title">ORDER SUMMARY</h3>
            <div className="cart-page__summary-row"><span className="text-muted">Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
            <div className="cart-page__summary-row"><span className="text-muted">Shipping</span><span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
            {promoApplied && <div className="cart-page__summary-row cart-page__summary-row--discount"><span className="text-accent">Discount (10%)</span><span className="text-accent">-₹{discountAmount.toLocaleString('en-IN')}</span></div>}

            <div className="cart-page__promo">
              <input type="text" placeholder="Promo code" value={promoCode} onChange={e => setPromoCode(e.target.value)} className="cart-page__promo-input" disabled={promoApplied} />
              <button className="cart-page__promo-btn font-body text-uppercase interactive" onClick={handlePromo} disabled={promoApplied}>{promoApplied ? 'APPLIED' : 'APPLY'}</button>
            </div>

            <div className="cart-page__summary-row cart-page__summary-row--total">
              <span className="font-wide">TOTAL</span>
              <span className="font-wide">₹{finalTotal.toLocaleString('en-IN')}</span>
            </div>
            {shipping > 0 && <p className="cart-page__free-note text-muted">Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for free shipping</p>}
            <Link to="/checkout" className="cart-page__checkout-btn font-wide text-uppercase interactive">PROCEED TO CHECKOUT</Link>
            <Link to="/shop" className="cart-page__continue-btn font-body text-uppercase interactive text-muted">← CONTINUE SHOPPING</Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CartPage;
