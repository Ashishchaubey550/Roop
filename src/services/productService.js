import wixClient from '../lib/wixClient';

const COLLECTION_ID = 'Products';

/**
 * Fetch all products from Wix CMS
 */
export async function getAllProducts() {
  try {
    const result = await wixClient.items.query(COLLECTION_ID).find();
    return result.items.map(mapWixProductToLocal);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
}

/**
 * Map Wix CMS item to your existing product shape
 * Ensures all fields have safe defaults to prevent runtime errors
 */
function mapWixProductToLocal(wixItem) {
  const data = wixItem;
  return {
    id: data.productId || data._id,
    name: data.name || 'Untitled Product',
    slug: data.slug || '',
    price: Number(data.price) || 0,
    comparePrice: Number(data.comparePrice) || null,
    category: data.category || 'regular',
    collection: data.collection || '',
    images: parseJSON(data.images, []),
    sizes: parseJSON(data.sizes, []),
    colors: parseJSON(data.colors, []),
    tag: data.tag || null,
    description: data.description || '',
    details: {
      fabric: data.fabric || '',
      fit: data.fit || '',
      care: data.care || '',
      origin: data.origin || '',
    },
    inStock: data.inStock !== false,
    rating: Number(data.rating) || 0,
    reviewCount: Number(data.reviewCount) || 0,
  };
}

/**
 * Safely parse JSON strings or return the value if already parsed
 */
function parseJSON(value, fallback) {
  if (!value) return fallback;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try { return JSON.parse(value); }
    catch { return fallback; }
  }
  return fallback;
}
