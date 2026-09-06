import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useProducts } from '../context/ProductsContext';
import './WishlistPage.css';

const WishlistPage = () => {
  const { getProductById } = useProducts();
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const products = wishlist.map(id => getProductById(id)).filter(Boolean);

  const handleAddToCart = (product) => {
    addToCart(product.id, product.name, product.price, product.images[0], product.sizes[1] || product.sizes[0], product.colors[0].name);
    addToast(`${product.name} added to cart`, 'success');
  };

  return (
    <section className="wishlist-page">
      <div className="container-wide">
        <div className="wishlist-page__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link><span className="wishlist-page__sep">→</span><span>Wishlist</span>
        </div>
        <h1 className="wishlist-page__title font-wide text-uppercase">YOUR WISHLIST</h1>
        <p className="wishlist-page__count text-muted">{products.length} items</p>

        {products.length === 0 ? (
          <div className="wishlist-page__empty">
            <span className="wishlist-page__empty-icon">♡</span>
            <p className="font-wide text-uppercase">NO SAVED ITEMS</p>
            <p className="text-muted">Browse our collection and heart items to save them here.</p>
            <Link to="/shop" className="wishlist-page__shop-btn font-wide text-uppercase interactive">EXPLORE SHOP →</Link>
          </div>
        ) : (
          <div className="wishlist-page__grid">
            {products.map(product => (
              <div key={product.id} className="wishlist-card">
                <Link to={`/product/${product.slug}`} className="wishlist-card__image interactive">
                  {product.tag && <span className={`wishlist-card__tag font-body text-uppercase ${product.tag === 'LIMITED' ? 'tag--limited' : ''}`}>{product.tag}</span>}
                  <img src={product.images[0]} alt={product.name} loading="lazy" />
                </Link>
                <div className="wishlist-card__info">
                  <Link to={`/product/${product.slug}`} className="interactive"><h3 className="font-body">{product.name}</h3></Link>
                  <span className="wishlist-card__price font-wide">₹{(product.price || 0).toLocaleString('en-IN')}</span>
                  <div className="wishlist-card__actions">
                    <button className="wishlist-card__cart-btn font-wide text-uppercase interactive" onClick={() => handleAddToCart(product)}>ADD TO CART</button>
                    <button className="wishlist-card__remove-btn interactive" onClick={() => { toggleWishlist(product.id); addToast('Removed from wishlist'); }} aria-label="Remove">✕</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default WishlistPage;
