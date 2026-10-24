import wixClient from '../lib/wixClient';

const TOKEN_KEY = 'wix_member_tokens';

/**
 * Login with email and password
 */
export async function login(email, password) {
  if (!wixClient) return { success: false, error: 'Wix not configured' };
  try {
    const response = await wixClient.auth.login({ email, password });

    if (response.loginState === 'SUCCESS') {
      const tokens = await wixClient.auth.getMemberTokensForDirectLogin(response.data.sessionToken);
      wixClient.auth.setTokens(tokens);
      localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
      return { success: true, data: response };
    } else if (response.loginState === 'EMAIL_VERIFICATION_REQUIRED') {
      return { success: false, error: 'Please verify your email first.' };
    } else if (response.loginState === 'OWNER_APPROVAL_REQUIRED') {
      return { success: false, error: 'Account pending admin approval.' };
    } else {
      return { success: false, error: response.errorCode || 'Login failed.' };
    }
  } catch (error) {
    console.error('Login error:', error);
    const msg = error.message || 'Login failed. Check your credentials.';
    return { success: false, error: msg };
  }
}

/**
 * Register a new member
 */
export async function register(email, password, firstName, lastName) {
  if (!wixClient) return { success: false, error: 'Wix not configured' };
  try {
    const response = await wixClient.auth.register({
      email,
      password,
      profile: {
        nickname: `${firstName} ${lastName}`.trim(),
      },
    });

    if (response.loginState === 'SUCCESS') {
      const tokens = await wixClient.auth.getMemberTokensForDirectLogin(response.data.sessionToken);
      wixClient.auth.setTokens(tokens);
      localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
      return { success: true, data: response };
    } else if (response.loginState === 'EMAIL_VERIFICATION_REQUIRED') {
      return { success: false, error: 'Please check your email to verify your account.' };
    } else if (response.loginState === 'OWNER_APPROVAL_REQUIRED') {
      return { success: false, error: 'Account created! Awaiting admin approval.' };
    } else {
      return { success: false, error: response.errorCode || 'Registration failed.' };
    }
  } catch (error) {
    console.error('Register error:', error);
    return { success: false, error: error.message || 'Registration failed.' };
  }
}

/**
 * Start Google OAuth login flow
 * Generates OAuth data and redirects to Wix login page with Google option
 */
export async function startGoogleLogin() {
  if (!wixClient) return;
  try {
    const oauthData = wixClient.auth.generateOAuthData(
      window.location.origin + '/account/oauth/callback',
      window.location.href
    );
    // Save state for callback verification
    sessionStorage.setItem('wix_oauth_data', JSON.stringify(oauthData));

    const { authUrl } = await wixClient.auth.getAuthUrl(oauthData, {
      prompt: 'login',
    });
    // Redirect to Wix login page (which includes Google option)
    window.location.href = authUrl;
  } catch (error) {
    console.error('Google login error:', error);
    throw error;
  }
}

/**
 * Handle OAuth callback after Wix login redirect
 */
export async function handleOAuthCallback() {
  if (!wixClient) return { success: false, error: 'Wix not configured' };
  try {
    const oauthDataStr = sessionStorage.getItem('wix_oauth_data');
    if (!oauthDataStr) return { success: false, error: 'No OAuth session found.' };

    const oauthData = JSON.parse(oauthDataStr);
    const { code, state } = wixClient.auth.parseFromUrl();

    if (!code) return { success: false, error: 'No authorization code received.' };

    const tokens = await wixClient.auth.getMemberTokens(code, state, oauthData);
    wixClient.auth.setTokens(tokens);
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
    sessionStorage.removeItem('wix_oauth_data');

    return { success: true };
  } catch (error) {
    console.error('OAuth callback error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Logout
 */
export function logout() {
  if (wixClient) {
    wixClient.auth.logout(window.location.origin);
  }
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Check if user is logged in
 */
export function isLoggedIn() {
  if (!wixClient) return false;
  return wixClient.auth.loggedIn();
}

/**
 * Restore tokens from localStorage on app load
 */
export function restoreTokens() {
  if (!wixClient) return false;
  try {
    const tokensStr = localStorage.getItem(TOKEN_KEY);
    if (tokensStr) {
      const tokens = JSON.parse(tokensStr);
      wixClient.auth.setTokens(tokens);
      return true;
    }
  } catch {
    localStorage.removeItem(TOKEN_KEY);
  }
  return false;
}

/**
 * Get current member data
 */
export async function getCurrentMember() {
  if (!wixClient) return null;
  try {
    const { member } = await wixClient.members.getCurrentMember({
      fieldsets: ['FULL'],
    });
    return member;
  } catch (error) {
    console.error('Get member error:', error);
    return null;
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordReset(email) {
  if (!wixClient) return { success: false, error: 'Wix not configured' };
  try {
    await wixClient.auth.sendPasswordResetEmail(email, window.location.origin + '/account/login');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
