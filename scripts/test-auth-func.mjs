import { createClient, OAuthStrategy } from '@wix/sdk';
const wixClient = createClient({ auth: OAuthStrategy({ clientId: "507b90b3-82b7-4665-ace7-f4a7b97fd386" }) });
console.log(wixClient.auth.login.toString());
