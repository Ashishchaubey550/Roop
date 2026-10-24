import wixClient from '../lib/wixClient';

const ORDERS_COLLECTION = 'Orders';

/**
 * Generate a unique order ID like ROOP-2609-XXXXX
 */
function generateOrderId() {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ROOP-${day}${month}-${random}`;
}

/**
 * Create a new order in Wix CMS
 */
export async function createOrder(orderData) {
  if (!wixClient) throw new Error('Wix not configured');
  
  const orderId = generateOrderId();
  
  try {
    const result = await wixClient.items.insert(ORDERS_COLLECTION, {
      orderId,
      userId: orderData.userId,
      userEmail: orderData.userEmail || '',
      userName: orderData.userName || '',
      items: JSON.stringify(orderData.items),
      itemCount: orderData.items.length,
      subtotal: orderData.subtotal,
      shipping: orderData.shipping,
      totalAmount: orderData.totalAmount,
      shippingAddress: JSON.stringify(orderData.shippingAddress),
      phone: orderData.phone || '',
      paymentMethod: orderData.paymentMethod || 'cod',
      paymentStatus: orderData.paymentMethod === 'cod' ? 'cod' : 'pending',
      paymentId: '',
      orderStatus: 'confirmed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    
    console.log('✅ Order created:', orderId);
    return { ...result, orderId };
  } catch (error) {
    console.error('Failed to create order:', error);
    throw error;
  }
}

/**
 * Update order status
 */
export async function updateOrderStatus(orderItemId, updates) {
  if (!wixClient) return;
  try {
    const result = await wixClient.items.query(ORDERS_COLLECTION).eq('_id', orderItemId).find();
    if (result.items.length > 0) {
      await wixClient.items.update(ORDERS_COLLECTION, {
        ...result.items[0],
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Failed to update order:', error);
    throw error;
  }
}

/**
 * Get orders for a specific user
 */
export async function getUserOrders(userId) {
  if (!wixClient || !userId) return [];
  try {
    const result = await wixClient.items
      .query(ORDERS_COLLECTION)
      .eq('userId', userId)
      .descending('_createdDate')
      .find();

    return result.items.map(o => ({
      ...o,
      items: safeParseJSON(o.items, []),
      shippingAddress: safeParseJSON(o.shippingAddress, {}),
    }));
  } catch (error) {
    console.error('Failed to fetch orders:', error);
    return [];
  }
}

/**
 * Get a single order by orderId
 */
export async function getOrderById(orderId) {
  if (!wixClient) return null;
  try {
    const result = await wixClient.items
      .query(ORDERS_COLLECTION)
      .eq('orderId', orderId)
      .find();

    if (result.items.length > 0) {
      const o = result.items[0];
      return {
        ...o,
        items: safeParseJSON(o.items, []),
        shippingAddress: safeParseJSON(o.shippingAddress, {}),
      };
    }
  } catch (error) {
    console.error('Failed to fetch order:', error);
  }
  return null;
}

function safeParseJSON(str, fallback) {
  if (!str) return fallback;
  if (typeof str !== 'string') return str;
  try { return JSON.parse(str); }
  catch { return fallback; }
}
