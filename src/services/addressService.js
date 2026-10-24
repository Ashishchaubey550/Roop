import wixClient from '../lib/wixClient';

const COLLECTION_ID = 'Addresses';

/**
 * Get all addresses for a user
 */
export async function getUserAddresses(userId) {
  if (!wixClient || !userId) return [];
  try {
    const result = await wixClient.items
      .query(COLLECTION_ID)
      .eq('userId', userId)
      .find();
    return result.items;
  } catch (error) {
    console.error('Failed to fetch addresses:', error);
    return [];
  }
}

/**
 * Add a new address
 */
export async function addAddress(userId, address) {
  if (!wixClient || !userId) throw new Error('Not authenticated');
  try {
    // If this is set as default, unset other defaults
    if (address.isDefault) {
      await unsetAllDefaults(userId);
    }

    const result = await wixClient.items.insert(COLLECTION_ID, {
      userId,
      label: address.label || 'Home',
      firstName: address.firstName,
      lastName: address.lastName || '',
      phone: address.phone,
      address: address.address,
      city: address.city,
      state: address.state || '',
      pincode: address.pincode,
      isDefault: address.isDefault || false,
    });
    return result;
  } catch (error) {
    console.error('Failed to add address:', error);
    throw error;
  }
}

/**
 * Update an existing address
 */
export async function updateAddress(addressId, address) {
  if (!wixClient) throw new Error('Not authenticated');
  try {
    if (address.isDefault) {
      await unsetAllDefaults(address.userId);
    }

    const existing = await wixClient.items.query(COLLECTION_ID).eq('_id', addressId).find();
    if (existing.items.length === 0) throw new Error('Address not found');

    await wixClient.items.update(COLLECTION_ID, {
      ...existing.items[0],
      ...address,
    });
  } catch (error) {
    console.error('Failed to update address:', error);
    throw error;
  }
}

/**
 * Delete an address
 */
export async function deleteAddress(addressId) {
  if (!wixClient) throw new Error('Not authenticated');
  try {
    await wixClient.items.remove(COLLECTION_ID, addressId);
  } catch (error) {
    console.error('Failed to delete address:', error);
    throw error;
  }
}

/**
 * Set an address as default
 */
export async function setDefaultAddress(userId, addressId) {
  if (!wixClient) return;
  try {
    await unsetAllDefaults(userId);
    const result = await wixClient.items.query(COLLECTION_ID).eq('_id', addressId).find();
    if (result.items.length > 0) {
      await wixClient.items.update(COLLECTION_ID, { ...result.items[0], isDefault: true });
    }
  } catch (error) {
    console.error('Failed to set default address:', error);
  }
}

async function unsetAllDefaults(userId) {
  try {
    const all = await wixClient.items.query(COLLECTION_ID).eq('userId', userId).eq('isDefault', true).find();
    for (const addr of all.items) {
      await wixClient.items.update(COLLECTION_ID, { ...addr, isDefault: false });
    }
  } catch { /* ignore */ }
}
