# Wix CMS & Backend Integration Guide for ROOP E-Commerce

## Your Current Setup

You have a **React + Vite** e-commerce site with:
- **34 products** hardcoded in [`products.js`](file:///media/ashish/Project/website/src/data/products.js)
- Client-side cart, wishlist, and toast contexts
- Pages: Shop, Product detail, Cart, Checkout, Auth (Login/Register), Account, Search, Wishlist
- Deployed via Vercel (`vercel.json` present)

> [!IMPORTANT]
> **Your site is a standalone React app hosted on Vercel, NOT a Wix-hosted site.** This fundamentally shapes your integration approach. You'll use Wix as a **headless CMS + backend** via their JavaScript SDK and REST APIs.

---

## Understanding the Wix Free Tier Limitations

| Feature | Free Tier | What It Means for You |
|---|---|---|
| **Wix CMS (Content Manager)** | ✅ Available | You can create collections (databases) and manage data |
| **Wix Data API** | ✅ Available | Read/write data from external apps via REST or SDK |
| **Wix Members** | ✅ Basic | User auth with login/register |
| **Wix eCommerce** | ❌ Paid (Business plan) | No built-in cart/checkout/payments on free tier |
| **Custom domain** | ❌ Paid | Free tier shows `yoursite.wixsite.com` |
| **Velo (backend code)** | ✅ Available | Server-side JavaScript on Wix |
| **API rate limits** | Moderate | Sufficient for small-medium traffic |

> [!WARNING]
> Wix's **e-commerce module** (Wix Stores) requires a **paid Business plan** (₹675+/month). On the free tier, you **cannot** use Wix's built-in checkout, payments, or order management. You'll need to build those yourself or use third-party services (Razorpay, Stripe).

---

## Architecture Overview

```mermaid
graph LR
    A["React App<br/>(Vercel)"] -->|"Wix JS SDK /<br/>REST API"| B["Wix Headless<br/>(Free Tier)"]
    B --> C["CMS Collections<br/>(Products, Orders, Users)"]
    B --> D["Velo Backend<br/>(Server Functions)"]
    A -->|"Payment API"| E["Razorpay / Stripe<br/>(Payment Gateway)"]
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#0f3460,stroke:#16213e,color:#fff
    style C fill:#16213e,stroke:#0f3460,color:#fff
    style D fill:#16213e,stroke:#0f3460,color:#fff
    style E fill:#533483,stroke:#e94560,color:#fff
```

---

## Step-by-Step Implementation

---

### Phase 1: Set Up Wix Headless Project

#### Step 1.1 — Create a Wix Headless Project

1. Go to [**Wix Headless**](https://www.wix.com/studio/headless-cms) (not the regular Wix website builder)
2. Sign in with your Wix account
3. Click **"Create a Project"** → choose **"Headless"**
4. This gives you a **Wix project dashboard** without a Wix-hosted site

#### Step 1.2 — Get Your API Keys

1. In the Wix dashboard, go to **Settings → API Keys** (or **OAuth Apps**)
2. Create a new **OAuth App**:
   - Name: `ROOP Website`
   - Redirect URL: `https://your-vercel-domain.vercel.app`
3. Note down:
   - **Client ID** (also called App ID)
   - **API Key** (for server-to-server calls)
4. Go to **Settings → Headless Settings** and note your **Site ID**

#### Step 1.3 — Install the Wix SDK in Your Project

```bash
npm install @wix/sdk @wix/data @wix/members
```

---

### Phase 2: Set Up CMS Collections (Database)

#### Step 2.1 — Create Collections in Wix Dashboard

Go to **CMS → Collections** in your Wix dashboard and create these:

##### Collection: `Products`

| Field Name | Type | Notes |
|---|---|---|
| `productId` | Text | Unique ID (e.g., `lsc-003`) |
| `name` | Text | Product name |
| `slug` | Text | URL-friendly name |
| `price` | Number | Price in ₹ |
| `comparePrice` | Number | Original price (nullable) |
| `category` | Text | `oversize`, `regular`, `special` |
| `collection` | Text | `LSC`, `SSC`, `SMC` |
| `images` | Gallery / Image | Product images |
| `sizes` | Tags | Available sizes |
| `colors` | Rich Text / JSON | Color options as JSON string |
| `tag` | Text | `NEW`, `LIMITED`, `BEST SELLER`, or empty |
| `description` | Text (Long) | Product description |
| `fabric` | Text | Fabric details |
| `fit` | Text | Fit type |
| `care` | Text | Care instructions |
| `origin` | Text | Manufacturing origin |
| `inStock` | Boolean | Stock availability |
| `rating` | Number | Average rating |
| `reviewCount` | Number | Number of reviews |

##### Collection: `Orders`

| Field Name | Type | Notes |
|---|---|---|
| `orderId` | Text | Auto-generated order ID |
| `userId` | Text | Reference to member |
| `items` | Rich Text | JSON string of cart items |
| `totalAmount` | Number | Order total |
| `shippingAddress` | Rich Text | JSON of address fields |
| `paymentStatus` | Text | `pending`, `paid`, `failed` |
| `paymentId` | Text | Razorpay/Stripe payment ID |
| `orderStatus` | Text | `processing`, `shipped`, `delivered` |
| `createdAt` | Date | Order creation date |

##### Collection: `Wishlists`

| Field Name | Type | Notes |
|---|---|---|
| `userId` | Text | Member ID |
| `productId` | Text | Reference to product |

#### Step 2.2 — Set Collection Permissions

For each collection, set permissions in the Wix CMS:
- **Products**: Read = Anyone, Write = Admin only
- **Orders**: Read = Member (own data), Write = Member (own data)
- **Wishlists**: Read = Member (own data), Write = Member (own data)

---

### Phase 3: Create the Wix Client in Your React App

#### Step 3.1 — Create the SDK Client

Create a new file:

```
src/lib/wixClient.js
```

```javascript
import { createClient, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import { members } from '@wix/members';

// Store these in environment variables (.env)
const WIX_CLIENT_ID = import.meta.env.VITE_WIX_CLIENT_ID;

const wixClient = createClient({
  modules: { items, members },
  auth: OAuthStrategy({
    clientId: WIX_CLIENT_ID,
  }),
});

export default wixClient;
```

#### Step 3.2 — Add Environment Variables

Create [`.env`](file:///media/ashish/Project/website/.env) in your project root:

```env
VITE_WIX_CLIENT_ID=your-wix-client-id-here
```

> [!CAUTION]
> **Never commit `.env` to Git.** Add it to your [`.gitignore`](file:///media/ashish/Project/website/.gitignore) file.

---

### Phase 4: Replace Hardcoded Data with Wix CMS

#### Step 4.1 — Create a Data Service

Create `src/services/productService.js`:

```javascript
import wixClient from '../lib/wixClient';

const COLLECTION_ID = 'Products'; // Must match your Wix collection name

/**
 * Fetch all products from Wix CMS
 */
export async function getAllProducts() {
  try {
    const { items: products } = await wixClient.items
      .queryDataItems({ dataCollectionId: COLLECTION_ID })
      .find();

    return products.map(mapWixProductToLocal);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
}

/**
 * Fetch a single product by slug
 */
export async function getProductBySlug(slug) {
  try {
    const { items: products } = await wixClient.items
      .queryDataItems({ dataCollectionId: COLLECTION_ID })
      .eq('slug', slug)
      .find();

    return products.length > 0 ? mapWixProductToLocal(products[0]) : null;
  } catch (error) {
    console.error('Failed to fetch product:', error);
    return null;
  }
}

/**
 * Fetch products by category
 */
export async function getProductsByCategory(category) {
  try {
    let query = wixClient.items
      .queryDataItems({ dataCollectionId: COLLECTION_ID });

    if (category !== 'all') {
      query = query.eq('category', category);
    }

    const { items: products } = await query.find();
    return products.map(mapWixProductToLocal);
  } catch (error) {
    console.error('Failed to fetch products by category:', error);
    return [];
  }
}

/**
 * Search products
 */
export async function searchProducts(queryStr) {
  try {
    const { items: products } = await wixClient.items
      .queryDataItems({ dataCollectionId: COLLECTION_ID })
      .contains('name', queryStr)
      .find();

    return products.map(mapWixProductToLocal);
  } catch (error) {
    console.error('Failed to search products:', error);
    return [];
  }
}

/**
 * Map Wix CMS item → your existing product shape
 * This ensures backward compatibility with all your components
 */
function mapWixProductToLocal(wixItem) {
  const data = wixItem.data;
  return {
    id: data.productId,
    name: data.name,
    slug: data.slug,
    price: data.price,
    comparePrice: data.comparePrice || null,
    category: data.category,
    collection: data.collection,
    images: data.images || [],
    sizes: data.sizes || [],
    colors: typeof data.colors === 'string' ? JSON.parse(data.colors) : data.colors || [],
    tag: data.tag || null,
    description: data.description,
    details: {
      fabric: data.fabric,
      fit: data.fit,
      care: data.care,
      origin: data.origin,
    },
    inStock: data.inStock,
    rating: data.rating,
    reviewCount: data.reviewCount,
  };
}
```

#### Step 4.2 — Create a Products Context (with Caching)

Create `src/context/ProductsContext.jsx`:

```jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { getAllProducts } from '../services/productService';

const ProductsContext = createContext();

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        // Check sessionStorage cache first (avoid re-fetching on every nav)
        const cached = sessionStorage.getItem('roop_products');
        if (cached) {
          setProducts(JSON.parse(cached));
          setLoading(false);
          return;
        }

        const data = await getAllProducts();
        setProducts(data);
        sessionStorage.setItem('roop_products', JSON.stringify(data));
      } catch (err) {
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
  const searchProductsLocal = (query) => {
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
      getProductBySlug,
      getProductById,
      getProductsByCategory,
      getRelatedProducts,
      searchProducts: searchProductsLocal,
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
```

#### Step 4.3 — Update `main.jsx` to Include the Provider

```jsx
// In src/main.jsx, wrap your app:
import { ProductsProvider } from './context/ProductsContext';

// Inside your render:
<BrowserRouter>
  <ProductsProvider>
    <CartProvider>
      <WishlistProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </WishlistProvider>
    </CartProvider>
  </ProductsProvider>
</BrowserRouter>
```

#### Step 4.4 — Update Components to Use Context

**Before** (in any component like `ShopPage.jsx`):
```javascript
import products, { getProductsByCategory } from '../data/products';
```

**After**:
```javascript
import { useProducts } from '../context/ProductsContext';

function ShopPage() {
  const { products, loading, getProductsByCategory } = useProducts();

  if (loading) return <div className="loading-spinner">Loading...</div>;
  // ... rest of your component
}
```

---

### Phase 5: User Authentication (Wix Members)

#### Step 5.1 — Create Auth Service

Create `src/services/authService.js`:

```javascript
import wixClient from '../lib/wixClient';

/**
 * Login with email and password
 */
export async function login(email, password) {
  try {
    const response = await wixClient.auth.login({
      loginId: email,
      password,
    });
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Register a new member
 */
export async function register(email, password, firstName, lastName) {
  try {
    const response = await wixClient.auth.register({
      email,
      password,
      profile: { firstName, lastName },
    });
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Logout
 */
export async function logout() {
  await wixClient.auth.logout(window.location.href);
}

/**
 * Check if user is logged in
 */
export function isLoggedIn() {
  return wixClient.auth.loggedIn();
}

/**
 * Get current member data
 */
export async function getCurrentMember() {
  try {
    const member = await wixClient.members.getCurrentMember();
    return member;
  } catch {
    return null;
  }
}
```

#### Step 5.2 — Create Auth Context

Create `src/context/AuthContext.jsx`:

```jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { login, register, logout, isLoggedIn, getCurrentMember } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (isLoggedIn()) {
        const member = await getCurrentMember();
        setUser(member);
      }
      setAuthLoading(false);
    }
    checkAuth();
  }, []);

  const handleLogin = async (email, password) => {
    const result = await login(email, password);
    if (result.success) {
      const member = await getCurrentMember();
      setUser(member);
    }
    return result;
  };

  const handleRegister = async (email, password, firstName, lastName) => {
    const result = await register(email, password, firstName, lastName);
    if (result.success) {
      const member = await getCurrentMember();
      setUser(member);
    }
    return result;
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      authLoading,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
      isLoggedIn: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
```

---

### Phase 6: Orders Backend (Since Wix eCommerce Requires Paid Tier)

Since the Wix free tier doesn't include the eCommerce module, you'll store orders in a **CMS collection** and handle payments via **Razorpay**.

#### Step 6.1 — Install Razorpay

```bash
npm install razorpay
```

Add the Razorpay script to your [`index.html`](file:///media/ashish/Project/website/index.html):

```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

#### Step 6.2 — Create Order Service

Create `src/services/orderService.js`:

```javascript
import wixClient from '../lib/wixClient';

const ORDERS_COLLECTION = 'Orders';

/**
 * Create a new order in Wix CMS
 */
export async function createOrder(orderData) {
  try {
    const result = await wixClient.items.insertDataItem({
      dataCollectionId: ORDERS_COLLECTION,
      dataItem: {
        data: {
          orderId: `ROOP-${Date.now()}`,
          userId: orderData.userId,
          items: JSON.stringify(orderData.items),
          totalAmount: orderData.totalAmount,
          shippingAddress: JSON.stringify(orderData.shippingAddress),
          paymentStatus: 'pending',
          paymentId: '',
          orderStatus: 'processing',
          createdAt: new Date().toISOString(),
        },
      },
    });
    return result;
  } catch (error) {
    console.error('Failed to create order:', error);
    throw error;
  }
}

/**
 * Update order payment status after Razorpay callback
 */
export async function updateOrderPayment(orderItemId, paymentId, status) {
  try {
    await wixClient.items.updateDataItem({
      dataCollectionId: ORDERS_COLLECTION,
      dataItemId: orderItemId,
      dataItem: {
        data: {
          paymentStatus: status,
          paymentId: paymentId,
        },
      },
    });
  } catch (error) {
    console.error('Failed to update order:', error);
    throw error;
  }
}

/**
 * Get orders for a specific user
 */
export async function getUserOrders(userId) {
  try {
    const { items: orders } = await wixClient.items
      .queryDataItems({ dataCollectionId: ORDERS_COLLECTION })
      .eq('userId', userId)
      .descending('createdAt')
      .find();

    return orders.map(o => ({
      ...o.data,
      items: JSON.parse(o.data.items),
      shippingAddress: JSON.parse(o.data.shippingAddress),
    }));
  } catch (error) {
    console.error('Failed to fetch orders:', error);
    return [];
  }
}
```

#### Step 6.3 — Integrate Razorpay in Checkout

Update your [`CheckoutPage.jsx`](file:///media/ashish/Project/website/src/pages/CheckoutPage.jsx) to use Razorpay:

```javascript
// Add this function to your CheckoutPage component:

const handlePayment = async (orderData) => {
  // 1. Create order in Wix CMS
  const order = await createOrder(orderData);

  // 2. Open Razorpay payment modal
  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: orderData.totalAmount * 100, // Razorpay uses paise
    currency: 'INR',
    name: 'ROOP',
    description: `Order #${order.data.orderId}`,
    handler: async function (response) {
      // 3. On success, update order in Wix CMS
      await updateOrderPayment(
        order._id,
        response.razorpay_payment_id,
        'paid'
      );
      // 4. Redirect to confirmation
      navigate('/order-confirmation', {
        state: { orderId: order.data.orderId },
      });
    },
    prefill: {
      name: orderData.shippingAddress.name,
      email: orderData.shippingAddress.email,
      contact: orderData.shippingAddress.phone,
    },
    theme: { color: '#111' },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
};
```

---

### Phase 7: Persist Wishlist & Cart to Wix CMS

#### Step 7.1 — Server-Synced Wishlist

Update your [`WishlistContext.jsx`](file:///media/ashish/Project/website/src/context/WishlistContext.jsx) to sync with Wix:

```javascript
// When user adds to wishlist AND is logged in:
import wixClient from '../lib/wixClient';

async function addToWishlistRemote(userId, productId) {
  await wixClient.items.insertDataItem({
    dataCollectionId: 'Wishlists',
    dataItem: {
      data: { userId, productId },
    },
  });
}

async function removeFromWishlistRemote(userId, productId) {
  const { items } = await wixClient.items
    .queryDataItems({ dataCollectionId: 'Wishlists' })
    .eq('userId', userId)
    .eq('productId', productId)
    .find();

  if (items.length > 0) {
    await wixClient.items.removeDataItem({
      dataCollectionId: 'Wishlists',
      dataItemId: items[0]._id,
    });
  }
}
```

---

### Phase 8: Populate Wix CMS with Your Existing Data

You need to migrate your 34 products from the hardcoded file to Wix CMS.

#### Option A: Manual Entry (Small catalog — feasible for 34 products)
Go to CMS → Products collection → Add items manually via the Wix dashboard UI.

#### Option B: Bulk Import Script (Recommended)

Create a one-time migration script `scripts/migrate-to-wix.js`:

```javascript
import { createClient, ApiKeyStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import products from '../src/data/products.js';

const client = createClient({
  modules: { items },
  auth: ApiKeyStrategy({
    siteId: 'YOUR_SITE_ID',
    apiKey: 'YOUR_API_KEY',
  }),
});

async function migrate() {
  for (const product of products) {
    try {
      await client.items.insertDataItem({
        dataCollectionId: 'Products',
        dataItem: {
          data: {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            comparePrice: product.comparePrice,
            category: product.category,
            collection: product.collection,
            images: product.images,
            sizes: product.sizes,
            colors: JSON.stringify(product.colors),
            tag: product.tag || '',
            description: product.description,
            fabric: product.details.fabric,
            fit: product.details.fit,
            care: product.details.care,
            origin: product.details.origin,
            inStock: product.inStock,
            rating: product.rating,
            reviewCount: product.reviewCount,
          },
        },
      });
      console.log(`✅ Migrated: ${product.name}`);
    } catch (error) {
      console.error(`❌ Failed: ${product.name}`, error.message);
    }
  }
}

migrate();
```

Run it once: `node scripts/migrate-to-wix.js`

---

### Phase 9: Environment Variables for Vercel Deployment

In your **Vercel dashboard** → Project Settings → Environment Variables, add:

| Variable | Value |
|---|---|
| `VITE_WIX_CLIENT_ID` | Your Wix OAuth Client ID |
| `VITE_RAZORPAY_KEY_ID` | Your Razorpay Key ID |

---

## Final Project Structure

```
src/
├── lib/
│   └── wixClient.js          ← NEW: Wix SDK client
├── services/
│   ├── productService.js      ← NEW: CMS data fetching
│   ├── authService.js         ← NEW: Wix Members auth
│   └── orderService.js        ← NEW: Order management
├── context/
│   ├── ProductsContext.jsx    ← NEW: Products from CMS
│   ├── AuthContext.jsx        ← NEW: Authentication state
│   ├── CartContext.jsx        ← EXISTING: Keep as-is (localStorage)
│   ├── WishlistContext.jsx    ← MODIFY: Add server sync
│   └── ToastContext.jsx       ← EXISTING: Keep as-is
├── data/
│   └── products.js            ← KEEP: As fallback / migration source
├── components/                ← EXISTING: Minimal changes needed
├── pages/                     ← MODIFY: Use contexts instead of imports
└── App.jsx                    ← MINOR UPDATE: Add providers
```

---

## Summary: What's Free vs What Costs Money

| What You Need | Free Solution | Paid Alternative |
|---|---|---|
| **Product CMS** | ✅ Wix CMS Collections | — |
| **User Auth** | ✅ Wix Members (basic) | — |
| **Order Storage** | ✅ Wix CMS Collections | Wix eCommerce (₹675+/mo) |
| **Payments** | ✅ Razorpay (2% per txn) | Wix Payments (Business plan) |
| **Hosting** | ✅ Vercel (free tier) | — |
| **Email Notifications** | ✅ Razorpay auto-emails + free SMTP | Wix Automations (paid) |
| **Custom Domain** | ✅ Via Vercel (free) | Wix custom domain (paid) |

> [!TIP]
> **This approach actually gives you MORE control than a fully Wix-hosted store**, because you own your frontend, can customize everything, and only pay per-transaction fees to Razorpay (no monthly subscription).

---

## Recommended Implementation Order

1. **Set up Wix Headless project + API keys** (30 min)
2. **Create CMS collections** in Wix dashboard (30 min)
3. **Install SDK + create `wixClient.js`** (15 min)
4. **Create `productService.js` + `ProductsContext.jsx`** (1 hour)
5. **Migrate products** to Wix CMS (30 min)
6. **Update components** to use context (2 hours)
7. **Set up auth** (1-2 hours)
8. **Integrate Razorpay** for payments (2 hours)
9. **Server-sync wishlist** (1 hour)
10. **Test end-to-end** and deploy (1-2 hours)

**Total estimated time: ~1-2 days**
