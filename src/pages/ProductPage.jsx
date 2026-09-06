import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import gsap from 'gsap';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import './ProductPage.css';

const ProductPage = () => {
  const { getProductBySlug, getRelatedProducts, loading } = useProducts();
  const { slug } = useParams();
  const product = getProductBySlug(slug);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeAccordion, setActiveAccordion] = useState('description');
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addToast } = useToast();
  const pageRef = useRef(null);
  const imageRef = useRef(null);
  const infoRef = useRef(null);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[1] || product.sizes[0]);
      setSelectedColor(product.colors[0]?.name || '');
      setQuantity(1);
    }
  }, [slug, product]);

  useEffect(() => {
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(imageRef.current, { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.2 });
      gsap.fromTo(infoRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.35 });
    }, pageRef);
    return () => ctx.revert();
  }, [slug]);

  if (loading) return <div className="pdp" style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}><p className="font-wide text-uppercase" style={{ opacity: 0.5, letterSpacing: "0.2em" }}>LOADING...</p></div>;

  if (!product) {
    return (
      <section className="pdp" ref={pageRef}>
        <div className="container-wide pdp__not-found">
          <h2 className="font-wide text-uppercase">PRODUCT NOT FOUND</h2>
          <p className="text-muted">The product you're looking for doesn't exist or has been removed.</p>
          <Link to="/shop" className="pdp__back-btn font-wide text-uppercase interactive">← BACK TO SHOP</Link>
        </div>
      </section>
    );
  }

  const related = getRelatedProducts(product.id, 4);
  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;

  const handleAddToCart = () => {
    if (!selectedSize) { addToast('Please select a size', 'error'); return; }
    addToCart(product.id, product.name, product.price, product.images[0], selectedSize, selectedColor, quantity);
    addToast(`${product.name} added to cart`, 'success');
  };

  const accordions = [
    { key: 'description', title: 'DESCRIPTION', content: product.description },
    { key: 'details', title: 'SIZE & FIT', content: `Fit: ${product.details.fit}\nFabric: ${product.details.fabric}` },
    { key: 'care', title: 'FABRIC & CARE', content: `${product.details.fabric}\n${product.details.care}` },
    { key: 'shipping', title: 'SHIPPING', content: 'Free shipping on orders above ₹999. Standard delivery: 5-7 business days. Express delivery available.' },
  ];

  return (
    <section className="pdp" ref={pageRef}>
      <div className="container-wide">
        {/* Breadcrumb */}
        <div className="pdp__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link>
          <span className="pdp__sep">→</span>
          <Link to="/shop" className="interactive">Shop</Link>
          <span className="pdp__sep">→</span>
          <Link to={`/shop/${product.category}`} className="interactive" style={{textTransform:'capitalize'}}>{product.category}</Link>
          <span className="pdp__sep">→</span>
          <span>{product.name}</span>
        </div>

        <div className="pdp__layout">
          {/* Left — Image */}
          <div className="pdp__image-col" ref={imageRef}>
            <div className="pdp__main-image">
              {product.tag && <span className={`pdp__tag font-body text-uppercase ${product.tag === 'LIMITED' ? 'tag--limited' : product.tag === 'BEST SELLER' ? 'tag--bestseller' : ''}`}>{product.tag}</span>}
              {discount > 0 && <span className="pdp__discount font-body">-{discount}%</span>}
              <img src={product.images[0]} alt={product.name} />
            </div>
          </div>

          {/* Right — Info */}
          <div className="pdp__info-col" ref={infoRef}>
            <span className="pdp__collection font-body text-uppercase text-muted">{product.collection} COLLECTION — {product.category} FIT</span>
            <h1 className="pdp__title font-wide text-uppercase">{product.name}</h1>

            {/* Rating */}
            <div className="pdp__rating">
              <div className="pdp__stars">{'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5 - Math.floor(product.rating))}</div>
              <span className="text-muted pdp__review-count">{product.rating} ({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="pdp__price-row">
              <span className="pdp__price font-wide">₹{(product.price || 0).toLocaleString('en-IN')}</span>
              {product.comparePrice && <span className="pdp__compare-price">₹{(product.comparePrice || 0).toLocaleString('en-IN')}</span>}
              {discount > 0 && <span className="pdp__save-badge font-body text-uppercase">SAVE {discount}%</span>}
            </div>

            <p className="pdp__desc text-muted">{product.description}</p>

            {/* Color Selector */}
            {product.colors.length > 0 && (
              <div className="pdp__option-group">
                <label className="pdp__option-label font-body text-uppercase">Color: <span>{selectedColor}</span></label>
                <div className="pdp__colors">
                  {product.colors.map(c => (
                    <button key={c.name} className={`pdp__color-swatch interactive ${selectedColor === c.name ? 'active' : ''}`} style={{ background: c.hex }} onClick={() => setSelectedColor(c.name)} title={c.name} aria-label={c.name} />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="pdp__option-group">
              <div className="pdp__option-header">
                <label className="pdp__option-label font-body text-uppercase">Size: <span>{selectedSize}</span></label>
                <Link to="/size-guide" className="pdp__size-guide interactive text-muted">Size Guide →</Link>
              </div>
              <div className="pdp__sizes">
                {product.sizes.map(s => (
                  <button key={s} className={`pdp__size-btn font-body interactive ${selectedSize === s ? 'active' : ''}`} onClick={() => setSelectedSize(s)}>{s}</button>
                ))}
              </div>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="pdp__add-row">
              <div className="pdp__qty-control">
                <button className="interactive" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button className="interactive" onClick={() => setQuantity(q => q + 1)}>+</button>
              </div>
              <button className="pdp__add-btn font-wide text-uppercase interactive" onClick={handleAddToCart} disabled={!product.inStock}>
                {product.inStock ? 'ADD TO CART' : 'SOLD OUT'}
              </button>
              <button className={`pdp__wishlist-btn interactive ${isWishlisted(product.id) ? 'wishlisted' : ''}`} onClick={() => { toggleWishlist(product.id); addToast(isWishlisted(product.id) ? 'Removed from wishlist' : 'Added to wishlist'); }} aria-label="Toggle wishlist">
                <svg width="22" height="22" viewBox="0 0 24 24" fill={isWishlisted(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pdp__trust">
              <div className="pdp__trust-item"><span>✦</span> Free shipping above ₹999</div>
              <div className="pdp__trust-item"><span>↻</span> 7-day easy returns</div>
              <div className="pdp__trust-item"><span>◈</span> 100% secure checkout</div>
            </div>

            {/* Accordions */}
            <div className="pdp__accordions">
              {accordions.map(acc => (
                <div key={acc.key} className={`pdp__accordion ${activeAccordion === acc.key ? 'open' : ''}`}>
                  <button className="pdp__accordion-header interactive font-body text-uppercase" onClick={() => setActiveAccordion(activeAccordion === acc.key ? '' : acc.key)}>
                    <span>{acc.title}</span>
                    <span className="pdp__accordion-icon">{activeAccordion === acc.key ? '−' : '+'}</span>
                  </button>
                  {activeAccordion === acc.key && (
                    <div className="pdp__accordion-body text-muted">
                      {acc.content.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="pdp__related">
            <h2 className="pdp__related-title font-wide text-uppercase">YOU MAY ALSO LIKE</h2>
            <div className="pdp__related-grid">
              {related.map(rp => (
                <Link to={`/product/${rp.slug}`} key={rp.id} className="shop-card interactive">
                  <div className="shop-card__image">
                    {rp.tag && <span className={`shop-card__tag font-body text-uppercase ${rp.tag === 'LIMITED' ? 'tag--limited' : ''}`}>{rp.tag}</span>}
                    <img src={rp.images[0]} alt={rp.name} loading="lazy" />
                  </div>
                  <div className="shop-card__info">
                    <span className="shop-card__fit text-uppercase font-body">{rp.category} Fit</span>
                    <h3 className="shop-card__name font-body">{rp.name}</h3>
                    <span className="shop-card__price font-wide">₹{(rp.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductPage;
