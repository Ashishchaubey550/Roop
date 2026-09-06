import { createContext, useContext, useState, useEffect } from 'react';
import wixClient from '../lib/wixClient';
import { getAllProducts } from '../services/productService';
// Fallback to local data if Wix is not configured
import localProducts, {
  getProductBySlug as localGetBySlug,
  getProductById as localGetById,
  getProductsByCategory as localGetByCategory,
  getRelatedProducts as localGetRelated,
  searchProducts as localSearch,
  getFeaturedProducts as localGetFeatured,
} from '../data/products';

const ProductsContext = createContext();

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingCMS, setUsingCMS] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        // If Wix client is configured, try fetching from CMS
        if (wixClient) {
          // Check sessionStorage cache first (avoid re-fetching on every nav)
          const cached = sessionStorage.getItem('roop_products');
          if (cached) {
            setProducts(JSON.parse(cached));
            setUsingCMS(true);
            setLoading(false);
            return;
          }

          const data = await getAllProducts();
          if (data && data.length > 0) {
            setProducts(data);
            setUsingCMS(true);
            sessionStorage.setItem('roop_products', JSON.stringify(data));
            setLoading(false);
            return;
          }
        }

        // Fallback to local data
        console.log('📦 Using local product data (Wix CMS not configured or empty)');
        setProducts(localProducts);
        setUsingCMS(false);
      } catch (err) {
        console.error('Failed to fetch products from CMS, using local data:', err);
        setProducts(localProducts);
        setUsingCMS(false);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Helper functions matching your existing API from products.js
  const getProductBySlug = (slug) => products.find(p => p.slug === slug);
  const getProductById = (id) => products.find(p => p.id === id);
  const getProductsByCategory = (cat) =>
    cat === 'all' ? products : products.filter(p => p.category === cat);
  const getRelatedProducts = (productId, limit = 4) => {
    const product = getProductById(productId);
    if (!product) return products.slice(0, limit);
    return products.filter(p => p.id !== productId && p.category === product.category).slice(0, limit);
  };
  const searchProducts = (query) => {
    const q = query.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.includes(q) ||
      p.collection.toLowerCase().includes(q)
    );
  };
  const getFeaturedProducts = (limit = 8) =>
    products.filter(p => p.tag).slice(0, limit);

  return (
    <ProductsContext.Provider value={{
      products,
      loading,
      error,
      usingCMS,
      getProductBySlug,
      getProductById,
      getProductsByCategory,
      getRelatedProducts,
      searchProducts,
      getFeaturedProducts,
    }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) throw new Error('useProducts must be used within ProductsProvider');
  return context;
}
