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
