import { createClient, OAuthStrategy } from '@wix/sdk';
import { readFileSync } from 'fs';

const envContent = readFileSync('.env', 'utf-8');
const getEnv = (key) => {
  const match = envContent.match(new RegExp(`${key}=(.+)`));
  return match ? match[1].trim() : '';
};

const CLIENT_ID = getEnv('VITE_WIX_CLIENT_ID');

const wixClient = createClient({
  auth: OAuthStrategy({ clientId: CLIENT_ID })
});

async function run() {
  try {
    console.log("Attempting login with direct args...");
    const res = await wixClient.auth.login("ashish550chaubey@gmail.com", "somepassword");
    console.log(res);
  } catch(e) {
    console.log("ERROR MESSAGE:", e.message);
  }
}
run();
