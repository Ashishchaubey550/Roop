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
    console.log("Attempting login...");
    const res = await wixClient.auth.login({
      loginId: "ashish550chaubey@gmail.com",
      password: "somepassword"
    });
    console.log(res);
  } catch(e) {
    console.log("ERROR TYPE:", typeof e);
    console.log("ERROR KEYS:", Object.keys(e));
    console.log("ERROR MESSAGE:", e.message);
    if (e.message && typeof e.message === 'object') {
       console.log("MESSAGE OBJ:", JSON.stringify(e.message));
    }
  }
}
run();
