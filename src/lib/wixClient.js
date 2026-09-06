import { createClient, ApiKeyStrategy, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import { members } from '@wix/members';

// Wix SDK Client Configuration
const WIX_CLIENT_ID = import.meta.env.VITE_WIX_CLIENT_ID;
const WIX_API_KEY = import.meta.env.VITE_WIX_API_KEY;
const WIX_SITE_ID = import.meta.env.VITE_WIX_SITE_ID;

let wixClient;

// Use OAuthStrategy if Client ID is available, otherwise fall back to ApiKeyStrategy
if (WIX_CLIENT_ID && WIX_CLIENT_ID !== 'your-wix-client-id-here') {
  wixClient = createClient({
    modules: { items, members },
    auth: OAuthStrategy({
      clientId: WIX_CLIENT_ID,
    }),
  });
} else if (WIX_API_KEY && WIX_API_KEY !== 'paste-your-api-key-here') {
  wixClient = createClient({
    modules: { items, members },
    auth: ApiKeyStrategy({
      siteId: WIX_SITE_ID,
      apiKey: WIX_API_KEY,
    }),
  });
} else {
  console.warn(
    '⚠️ Wix SDK not configured. Add VITE_WIX_CLIENT_ID or VITE_WIX_API_KEY to your .env file.\n' +
    'Falling back to local product data.'
  );
  wixClient = null;
}

export default wixClient;
