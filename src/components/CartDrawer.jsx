import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import './CartDrawer.css';

const CartDrawer = ({ isOpen, onClose }) => {
  const drawerRef = useRef(null);
  const overlayRef = useRef(null);
  const { items, removeFromCart, updateQuantity, cartCount, subtotal, shipping, total } = useCart();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' });
      gsap.to(drawerRef.current, { x: 0, duration: 0.5, ease: 'power3.out' });
    } else {
      gsap.to(drawerRef.current, { x: '100%', duration: 0.4, ease: 'power3.in' });
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => {
        document.body.style.overflow = '';
      }});
    }
  }, [isOpen]);

  return (
    <div className={`cart-drawer-wrapper ${isOpen ? 'visible' : ''}`}>
      <div className="cart-drawer-overlay" ref={overlayRef} onClick={onClose} />
      <div className="cart-drawer" ref={drawerRef}>
        {/* Header */}
        <div className="cart-drawer__header">
          <h3 className="font-wide text-uppercase">YOUR CART <span className="cart-drawer__count">{cartCount}</span></h3>
          <button className="cart-drawer__close interactive" onClick={onClose} aria-label="Close cart">✕</button>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <span className="cart-drawer__empty-icon">✦</span>
            <p className="font-wide text-uppercase">YOUR CART IS EMPTY</p>
            <p className="text-muted">Discover our latest drops and find your next favorite piece.</p>
            <Link to="/shop" className="cart-drawer__shop-btn font-wide text-uppercase interactive" onClick={onClose}>
              EXPLORE SHOP →
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-drawer__items">
              {items.map((item, idx) => (
                <div key={idx} className="cart-drawer__item">
                  <div className="cart-drawer__item-img">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cart-drawer__item-info">
                    <h4 className="font-body">{item.name}</h4>
                    <p className="text-muted cart-drawer__item-variant">{item.size} / {item.color}</p>
                    <div className="cart-drawer__item-bottom">
                      <div className="cart-drawer__qty">
                        <button className="interactive" onClick={() => updateQuantity(idx, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button className="interactive" onClick={() => updateQuantity(idx, item.quantity + 1)}>+</button>
                      </div>
                      <span className="cart-drawer__item-price font-wide">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  <button className="cart-drawer__item-remove interactive" onClick={() => removeFromCart(idx)} aria-label="Remove item">✕</button>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="cart-drawer__footer">
              <div className="cart-drawer__summary">
                <div className="cart-drawer__row"><span className="text-muted">Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
                <div className="cart-drawer__row"><span className="text-muted">Shipping</span><span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
                {shipping > 0 && <p className="cart-drawer__free-note text-muted">Free shipping on orders above ₹999</p>}
                <div className="cart-drawer__row cart-drawer__row--total">
                  <span className="font-wide">TOTAL</span>
                  <span className="font-wide">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <Link to="/checkout" className="cart-drawer__checkout-btn font-wide text-uppercase interactive" onClick={onClose}>
                PROCEED TO CHECKOUT
              </Link>
              <Link to="/cart" className="cart-drawer__viewcart-btn font-wide text-uppercase interactive" onClick={onClose}>
                VIEW FULL CART
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
