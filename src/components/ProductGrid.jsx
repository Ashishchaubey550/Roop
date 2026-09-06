import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import './ProductGrid.css';

gsap.registerPlugin(ScrollTrigger);

const ProductGrid = () => {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const itemsRef = useRef([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const { products, loading } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addToast } = useToast();

  // Show 8 products on homepage
  const filteredProducts = (activeFilter === 'all' ? products : products.filter(p => p.category === activeFilter)).slice(0, 8);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(itemsRef.current.filter(Boolean),
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeFilter]);

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, product.name, product.price, product.images[0], product.sizes[1] || product.sizes[0], product.colors[0].name);
    addToast(`${product.name} added to cart`, 'success');
  };

  const handleWishlist = (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(productId);
    addToast(isWishlisted(productId) ? 'Removed from wishlist' : 'Added to wishlist', 'success');
  };

  if (loading) return null;

  return (
    <section className="products" ref={sectionRef}>
      <div className="container-wide">
        {/* Section Header */}
        <div className="products__header">
          <div className="products__header-left">
            <span className="products__label text-uppercase font-body text-muted">— Shop</span>
            <h2 className="products__title font-wide text-uppercase">LATEST DROPS</h2>
          </div>
          <div className="products__header-right">
            {['all', 'oversize', 'regular'].map(cat => (
              <button key={cat} className={`products__filter-btn font-body text-uppercase interactive ${activeFilter === cat ? 'active' : ''}`} onClick={() => setActiveFilter(cat)}>
                {cat === 'all' ? 'All' : cat === 'oversize' ? 'Oversize' : 'Regular'}
              </button>
            ))}
            <Link to="/shop" className="products__view-all font-wide text-uppercase interactive">VIEW ALL →</Link>
          </div>
        </div>

        {/* Product Grid */}
        <div className="products__grid" ref={gridRef}>
          {filteredProducts.map((product, idx) => (
            <Link
              to={`/product/${product.slug}`}
              key={product.id}
              className="product-card interactive"
              ref={el => itemsRef.current[idx] = el}
            >
              {/* Image */}
              <div className="product-card__image">
                {product.tag && (
                  <span className={`product-card__tag font-body text-uppercase ${product.tag === 'LIMITED' ? 'tag--limited' : product.tag === 'BEST SELLER' ? 'tag--bestseller' : ''}`}>
                    {product.tag}
                  </span>
                )}
                <button className={`product-card__wishlist interactive ${isWishlisted(product.id) ? 'wishlisted' : ''}`} onClick={(e) => handleWishlist(e, product.id)} aria-label="Toggle wishlist">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={isWishlisted(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                </button>
                <img src={product.images[0]} alt={product.name} loading="lazy" />
                <div className="product-card__actions">
                  <button className="product-card__cart-btn font-wide text-uppercase" onClick={(e) => handleAddToCart(e, product)}>ADD TO CART</button>
                </div>
              </div>

              {/* Info */}
              <div className="product-card__info">
                <span className="product-card__fit text-uppercase font-body">{product.category} Fit</span>
                <h3 className="product-card__name font-body">{product.name}</h3>
                <div className="product-card__price-row">
                  <span className="product-card__price font-wide">₹{(product.price || 0).toLocaleString('en-IN')}</span>
                  {product.comparePrice && <span className="product-card__compare">₹{(product.comparePrice || 0).toLocaleString('en-IN')}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;
