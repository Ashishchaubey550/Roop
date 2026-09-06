import wixClient from '../lib/wixClient';

const ORDERS_COLLECTION = 'Orders';

/**
 * Create a new order in Wix CMS
 */
export async function createOrder(orderData) {
  try {
    const result = await wixClient.items.insert(ORDERS_COLLECTION, {
      orderId: `ROOP-${Date.now()}`,
      userId: orderData.userId,
      items: JSON.stringify(orderData.items),
      totalAmount: orderData.totalAmount,
      shippingAddress: JSON.stringify(orderData.shippingAddress),
      paymentStatus: 'pending',
      paymentId: '',
      orderStatus: 'processing',
      createdAt: new Date().toISOString(),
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
    await wixClient.items.update(ORDERS_COLLECTION, {
      _id: orderItemId,
      paymentStatus: status,
      paymentId: paymentId,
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
    const result = await wixClient.items
      .query(ORDERS_COLLECTION)
      .eq('userId', userId)
      .descending('createdAt')
      .find();

    return result.items.map(o => ({
      ...o,
      items: JSON.parse(o.items),
      shippingAddress: JSON.parse(o.shippingAddress),
    }));
  } catch (error) {
    console.error('Failed to fetch orders:', error);
    return [];
  }
}
