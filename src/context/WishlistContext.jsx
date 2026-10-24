import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import wixClient from '../lib/wixClient';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();
const STORAGE_KEY = 'roop_wishlist';
const COLLECTION_ID = 'Wishlists';

// --- Wix CMS sync helpers ---
async function saveWishlistToServer(userId, wishlist) {
  if (!wixClient || !userId) return;
  try {
    const result = await wixClient.items.query(COLLECTION_ID).eq('userId', userId).find();
    
    if (result.items.length > 0) {
      await wixClient.items.update(COLLECTION_ID, {
        ...result.items[0],
        productIds: JSON.stringify(wishlist),
        updatedAt: new Date().toISOString(),
      });
    } else {
      await wixClient.items.insert(COLLECTION_ID, {
        userId,
        productIds: JSON.stringify(wishlist),
        updatedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Failed to save wishlist to server:', error);
  }
}

async function loadWishlistFromServer(userId) {
  if (!wixClient || !userId) return null;
  try {
    const result = await wixClient.items.query(COLLECTION_ID).eq('userId', userId).find();
    if (result.items.length > 0) {
      return JSON.parse(result.items[0].productIds || '[]');
    }
  } catch (error) {
    console.error('Failed to load wishlist from server:', error);
  }
  return null;
}

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id || user?.id || null;

  const [wishlist, setWishlist] = useState([]);

  // Load wishlist on login / clear on logout
  useEffect(() => {
    async function syncWishlist() {
      if (userId) {
        // User logged in — load from server
        const serverWishlist = await loadWishlistFromServer(userId);
        const localWishlist = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        
        if (serverWishlist && serverWishlist.length > 0) {
          // Merge server + local (deduplicate)
          const merged = [...new Set([...serverWishlist, ...localWishlist])];
          setWishlist(merged);
          saveWishlistToServer(userId, merged);
        } else if (localWishlist.length > 0) {
          setWishlist(localWishlist);
          saveWishlistToServer(userId, localWishlist);
        }
        localStorage.removeItem(STORAGE_KEY);
      } else {
        // User logged out — clear wishlist
        setWishlist([]);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    syncWishlist();
  }, [userId]);

  // Sync after changes
  const syncAfterChange = useCallback((newWishlist) => {
    if (userId) {
      saveWishlistToServer(userId, newWishlist);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newWishlist));
    }
  }, [userId]);

  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      const isCurrentlyWishlisted = prev.includes(productId);
      const newWishlist = isCurrentlyWishlisted
        ? prev.filter(id => id !== productId)
        : [...prev, productId];
      
      // Sync to server/localStorage
      syncAfterChange(newWishlist);
      return newWishlist;
    });
  };

  const isWishlisted = (productId) => wishlist.includes(productId);
  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted, wishlistCount }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
