/**
 * One-time migration script: Import products from local data to Wix CMS
 * Run: node scripts/migrate-to-wix.js
 */

import { createClient, ApiKeyStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import { readFileSync } from 'fs';

// Read config from .env
const envContent = readFileSync('.env', 'utf-8');
const getEnv = (key) => {
  const match = envContent.match(new RegExp(`${key}=(.+)`));
  return match ? match[1].trim() : '';
};

const SITE_ID = getEnv('VITE_WIX_SITE_ID');
const API_KEY = getEnv('VITE_WIX_API_KEY');

const productsModule = await import('../src/data/products.js');
const products = productsModule.default;

const client = createClient({
  modules: { items },
  auth: ApiKeyStrategy({
    siteId: SITE_ID,
    apiKey: API_KEY,
  }),
});

async function migrate() {
  console.log(`\n🚀 Starting migration of ${products.length} products to Wix CMS...\n`);
  
  let success = 0;
  let failed = 0;

  for (const product of products) {
    try {
      // Use the correct Wix SDK v2 API: items.insert(collectionId, data)
      await client.items.insert('Products', {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        comparePrice: product.comparePrice || 0,
        category: product.category,
        collection: product.collection,
        images: JSON.stringify(product.images),
        sizes: JSON.stringify(product.sizes),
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
      });
      success++;
      console.log(`✅ ${success}/${products.length} — ${product.name}`);
    } catch (error) {
      console.error(`❌ Failed: ${product.name} — ${error.message}`);
      failed++;
    }
  }

  console.log(`\n📊 Migration complete: ${success} succeeded, ${failed} failed out of ${products.length} total\n`);
}

migrate();
