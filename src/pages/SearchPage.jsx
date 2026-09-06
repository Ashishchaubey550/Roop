import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import './SearchPage.css';

const SearchPage = () => {
  const { searchProducts } = useProducts();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const { addToCart } = useCart();
  const { addToast } = useToast();

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (query.length >= 2) {
      setResults(searchProducts(query));
    } else {
      setResults([]);
    }
  }, [query]);

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, product.name, product.price, product.images[0], product.sizes[1] || product.sizes[0], product.colors[0].name);
    addToast(`${product.name} added to cart`, 'success');
  };

  return (
    <section className="search-page">
      <div className="container-wide">
        <div className="search-page__input-wrapper">
          <svg className="search-page__icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input ref={inputRef} type="text" className="search-page__input font-wide" placeholder="SEARCH PRODUCTS..." value={query} onChange={e => setQuery(e.target.value)} />
          {query && <button className="search-page__clear interactive" onClick={() => setQuery('')}>✕</button>}
        </div>

        {query.length >= 2 && (
          <p className="search-page__count text-muted">{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</p>
        )}

        {results.length > 0 ? (
          <div className="search-page__grid">
            {results.map(product => (
              <Link to={`/product/${product.slug}`} key={product.id} className="shop-card interactive">
                <div className="shop-card__image">
                  {product.tag && <span className={`shop-card__tag font-body text-uppercase ${product.tag === 'LIMITED' ? 'tag--limited' : ''}`}>{product.tag}</span>}
                  <img src={product.images[0]} alt={product.name} loading="lazy" />
                  <div className="shop-card__actions">
                    <button className="shop-card__cart-btn font-wide text-uppercase" onClick={(e) => handleAddToCart(e, product)}>ADD TO CART</button>
                  </div>
                </div>
                <div className="shop-card__info">
                  <span className="shop-card__fit text-uppercase font-body">{product.category} Fit</span>
                  <h3 className="shop-card__name font-body">{product.name}</h3>
                  <span className="shop-card__price font-wide">₹{(product.price || 0).toLocaleString('en-IN')}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : query.length >= 2 ? (
          <div className="search-page__empty">
            <p className="font-wide text-uppercase">NO RESULTS FOUND</p>
            <p className="text-muted">Try different keywords or browse our collections.</p>
            <Link to="/shop" className="search-page__shop-btn font-wide text-uppercase interactive">BROWSE ALL →</Link>
          </div>
        ) : (
          <div className="search-page__suggestions">
            <p className="text-muted search-page__suggest-label">POPULAR SEARCHES</p>
            <div className="search-page__suggest-tags">
              {['Oversize', 'Cosmic', 'Limited Edition', 'New Arrivals', 'Regular Fit', 'Best Sellers'].map(tag => (
                <button key={tag} className="search-page__suggest-tag interactive font-body" onClick={() => setQuery(tag)}>{tag}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SearchPage;
