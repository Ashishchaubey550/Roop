import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const STORAGE_KEY = 'roop_cart';

const loadCart = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
};

const cartReducer = (state, action) => {
  switch (action.type) {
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
  const [items, dispatch] = useReducer(cartReducer, [], loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (productId, name, price, image, size, color, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { productId, name, price, image, size, color, quantity } });
  };

  const removeFromCart = (index) => dispatch({ type: 'REMOVE_ITEM', payload: index });
  const updateQuantity = (index, quantity) => dispatch({ type: 'UPDATE_QUANTITY', payload: { index, quantity } });
  const clearCart = () => dispatch({ type: 'CLEAR' });

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, subtotal, shipping, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
