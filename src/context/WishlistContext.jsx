import { createContext, useContext, useState, useEffect } from 'react';
import wixClient from '../lib/wixClient';

const WishlistContext = createContext();
const STORAGE_KEY = 'roop_wishlist';

// Server sync functions for logged-in users
async function addToWishlistRemote(userId, productId) {
  if (!wixClient) return;
  try {
    await wixClient.items.insert('Wishlists', { userId, productId });
  } catch (error) {
    console.error('Failed to sync wishlist add:', error);
  }
}

async function removeFromWishlistRemote(userId, productId) {
  if (!wixClient) return;
  try {
    const result = await wixClient.items
      .query('Wishlists')
      .eq('userId', userId)
      .eq('productId', productId)
      .find();

    if (result.items.length > 0) {
      await wixClient.items.remove('Wishlists', result.items[0]._id);
    }
  } catch (error) {
    console.error('Failed to sync wishlist remove:', error);
  }
}

async function loadWishlistFromServer(userId) {
  if (!wixClient) return null;
  try {
    const result = await wixClient.items
      .query('Wishlists')
      .eq('userId', userId)
      .find();

    return result.items.map(item => item.productId);
  } catch (error) {
    console.error('Failed to load server wishlist:', error);
    return null;
  }
}

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  });

  const [userId, setUserId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const syncWithServer = async (uid) => {
    setUserId(uid);
    const serverWishlist = await loadWishlistFromServer(uid);
    if (serverWishlist) {
      setWishlist(prev => [...new Set([...prev, ...serverWishlist])]);
    }
  };

  const toggleWishlist = (productId) => {
    const isCurrentlyWishlisted = wishlist.includes(productId);
    setWishlist(prev =>
      isCurrentlyWishlisted
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
    if (userId) {
      if (isCurrentlyWishlisted) {
        removeFromWishlistRemote(userId, productId);
      } else {
        addToWishlistRemote(userId, productId);
      }
    }
  };

  const isWishlisted = (productId) => wishlist.includes(productId);
  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted, wishlistCount, syncWithServer }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
