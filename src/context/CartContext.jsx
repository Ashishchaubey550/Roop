import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import wixClient from '../lib/wixClient';
import { useAuth } from './AuthContext';

const CartContext = createContext();
const STORAGE_KEY = 'roop_cart';
const COLLECTION_ID = 'Carts';

// --- Wix CMS sync helpers ---
async function saveCartToServer(userId, items) {
  if (!wixClient || !userId) return;
  try {
    console.log('💾 Saving cart to CMS for user:', userId, 'items:', items.length);
    const result = await wixClient.items.query(COLLECTION_ID).eq('userId', userId).find();
    
    if (result.items.length > 0) {
      await wixClient.items.update(COLLECTION_ID, {
        ...result.items[0],
        cartItems: JSON.stringify(items),
        updatedAt: new Date().toISOString(),
      });
      console.log('✅ Cart updated in CMS');
    } else {
      await wixClient.items.insert(COLLECTION_ID, {
        userId,
        cartItems: JSON.stringify(items),
        updatedAt: new Date().toISOString(),
      });
      console.log('✅ Cart created in CMS');
    }
  } catch (error) {
    console.error('❌ Failed to save cart to server:', error.message);
  }
}

async function loadCartFromServer(userId) {
  if (!wixClient || !userId) return null;
  try {
    console.log('📥 Loading cart from CMS for user:', userId);
    const result = await wixClient.items.query(COLLECTION_ID).eq('userId', userId).find();
    if (result.items.length > 0) {
      const items = JSON.parse(result.items[0].cartItems || '[]');
      console.log('✅ Loaded cart from CMS:', items.length, 'items');
      return items;
    }
    console.log('📭 No cart found in CMS for this user');
  } catch (error) {
    console.error('❌ Failed to load cart from server:', error.message);
  }
  return null;
}

// --- Reducer ---
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_ITEMS':
      return action.payload;
    case 'ADD_ITEM': {
      const existing = state.findIndex(
        i => i.productId === action.payload.productId && i.size === action.payload.size && i.color === action.payload.color
      );
      if (existing >= 0) {
        const updated = [...state];
        updated[existing] = { ...updated[existing], quantity: updated[existing].quantity + action.payload.quantity };
        return updated;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_ITEM':
      return state.filter((_, i) => i !== action.payload);
    case 'UPDATE_QUANTITY': {
      const updated = [...state];
      updated[action.payload.index] = { ...updated[action.payload.index], quantity: Math.max(1, action.payload.quantity) };
      return updated;
    }
    case 'CLEAR':
      return [];
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const { user, isLoggedIn: loggedIn } = useAuth();
  const userId = user?._id || null;
  const prevUserIdRef = useRef(null);

  const [items, dispatch] = useReducer(cartReducer, []);
  const skipSyncRef = useRef(false); // prevent double-sync on initial load

  console.log('🛒 CartProvider render | user:', userId, '| loggedIn:', loggedIn, '| items:', items.length);

  // Load cart on login / clear on logout
  useEffect(() => {
    // Skip if userId hasn't actually changed
    if (prevUserIdRef.current === userId) return;
    prevUserIdRef.current = userId;

    async function syncCart() {
      if (userId) {
        console.log('👤 User logged in, syncing cart...');
        skipSyncRef.current = true;
        
        const serverCart = await loadCartFromServer(userId);
        
        if (serverCart && serverCart.length > 0) {
          dispatch({ type: 'SET_ITEMS', payload: serverCart });
          console.log('✅ Cart loaded from server:', serverCart.length, 'items');
        } else {
          console.log('📭 No server cart, starting empty');
          dispatch({ type: 'SET_ITEMS', payload: [] });
        }
        
        setTimeout(() => { skipSyncRef.current = false; }, 500);
      } else {
        console.log('👤 User logged out, clearing cart');
        dispatch({ type: 'CLEAR' });
      }
    }
    syncCart();
  }, [userId]);

  // Sync to server on every cart change (if logged in)
  useEffect(() => {
    if (skipSyncRef.current) return;
    if (userId && items.length >= 0) {
      saveCartToServer(userId, items);
    }
  }, [items, userId]);

  const addToCart = (productId, name, price, image, size, color, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { productId, name, price, image, size, color, quantity } });
  };

  const removeFromCart = (index) => dispatch({ type: 'REMOVE_ITEM', payload: index });
  const updateQuantity = (index, quantity) => dispatch({ type: 'UPDATE_QUANTITY', payload: { index, quantity } });
  const clearCart = () => {
    dispatch({ type: 'CLEAR' });
  };

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, subtotal, shipping, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
