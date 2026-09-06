import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import './ShopPage.css';

gsap.registerPlugin(ScrollTrigger);

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'popular', label: 'Most Popular' },
];

const ShopPage = () => {
  const { category: urlCategory } = useParams();
  const [activeCategory, setActiveCategory] = useState(urlCategory || 'all');
  const [sortBy, setSortBy] = useState('newest');
  const [gridCols, setGridCols] = useState(4);
  const gridRef = useRef(null);
  const headerRef = useRef(null);
  const { getProductsByCategory, loading } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addToast } = useToast();

  useEffect(() => {
    if (urlCategory) setActiveCategory(urlCategory);
  }, [urlCategory]);

  const filteredProducts = getProductsByCategory(activeCategory);
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'popular') return b.reviewCount - a.reviewCount;
    return 0;
  });

  useEffect(() => {
    if (!gridRef.current) return;
    const items = gridRef.current.querySelectorAll('.shop-card');
    gsap.fromTo(items,
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.06, duration: 0.7, ease: 'power2.out' }
    );
  }, [activeCategory, sortBy]);

  useEffect(() => {
    if (!headerRef.current) return;
    gsap.fromTo(headerRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.2 }
    );
  }, []);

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

  if (loading) return <div className="shop-page" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p className="font-wide text-uppercase" style={{ opacity: 0.5, letterSpacing: '0.2em' }}>LOADING PRODUCTS...</p></div>;

  return (
    <section className="shop-page">
      <div className="container-wide">
        {/* Header */}
        <div className="shop-page__header" ref={headerRef}>
          <div className="shop-page__header-top">
            <div className="shop-page__breadcrumb text-muted">
              <Link to="/" className="interactive">Home</Link>
              <span className="shop-page__sep">→</span>
              <span>Shop</span>
              {activeCategory !== 'all' && <>
                <span className="shop-page__sep">→</span>
                <span className="text-accent" style={{textTransform:'capitalize'}}>{activeCategory}</span>
              </>}
            </div>
            <h1 className="shop-page__title font-wide text-uppercase">
              {activeCategory === 'all' ? 'ALL PRODUCTS' : activeCategory === 'oversize' ? 'OVERSIZE FIT' : activeCategory === 'regular' ? 'REGULAR FIT' : 'SPECIAL EDITIONS'}
            </h1>
            <p className="shop-page__count text-muted">{sortedProducts.length} products</p>
          </div>

          <div className="shop-page__controls">
            <div className="shop-page__filters">
              {['all', 'oversize', 'regular', 'special'].map(cat => (
                <button key={cat} className={`shop-page__filter-btn font-body text-uppercase interactive ${activeCategory === cat ? 'active' : ''}`} onClick={() => setActiveCategory(cat)}>
                  {cat === 'all' ? 'All' : cat === 'oversize' ? 'Oversize' : cat === 'regular' ? 'Regular' : 'Special'}
                </button>
              ))}
            </div>

            <div className="shop-page__right-controls">
              <div className="shop-page__grid-toggle">
                {[2, 3, 4].map(n => (
                  <button key={n} className={`shop-page__grid-btn interactive ${gridCols === n ? 'active' : ''}`} onClick={() => setGridCols(n)}>
                    {'▪'.repeat(n)}
                  </button>
                ))}
              </div>
              <select className="shop-page__sort interactive" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="shop-page__grid" ref={gridRef} style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}>
          {sortedProducts.map(product => (
            <Link to={`/product/${product.slug}`} key={product.id} className="shop-card interactive">
              <div className="shop-card__image">
                {product.tag && (
                  <span className={`shop-card__tag font-body text-uppercase ${product.tag === 'LIMITED' ? 'tag--limited' : product.tag === 'BEST SELLER' ? 'tag--bestseller' : ''}`}>
                    {product.tag}
                  </span>
                )}
                <button className={`shop-card__wishlist interactive ${isWishlisted(product.id) ? 'wishlisted' : ''}`} onClick={(e) => handleWishlist(e, product.id)} aria-label="Toggle wishlist">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                </button>
                <img src={product.images[0]} alt={product.name} loading="lazy" />
                <div className="shop-card__actions">
                  <button className="shop-card__cart-btn font-wide text-uppercase" onClick={(e) => handleAddToCart(e, product)}>ADD TO CART</button>
                </div>
              </div>
              <div className="shop-card__info">
                <span className="shop-card__fit text-uppercase font-body">{product.category} Fit</span>
                <h3 className="shop-card__name font-body">{product.name}</h3>
                <div className="shop-card__price-row">
                  <span className="shop-card__price font-wide">₹{(product.price || 0).toLocaleString('en-IN')}</span>
                  {product.comparePrice ? <span className="shop-card__compare-price">₹{(product.comparePrice || 0).toLocaleString('en-IN')}</span> : null}
                </div>
                {!product.inStock && <span className="shop-card__oos text-uppercase font-body">Sold Out</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopPage;
