import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const OAuthCallbackPage = () => {
  const { handleOAuthReturn } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Processing login...');

  useEffect(() => {
    async function processCallback() {
      try {
        const result = await handleOAuthReturn();
        if (result.success) {
          addToast('Signed in successfully!', 'success');
          // Redirect to the original page or account
          const oauthData = sessionStorage.getItem('wix_oauth_data');
          const originalUri = oauthData ? JSON.parse(oauthData).originalUri : null;
          navigate(originalUri || '/account');
        } else {
          setStatus('Login failed: ' + (result.error || 'Unknown error'));
          addToast(result.error || 'Login failed', 'error');
          setTimeout(() => navigate('/account/login'), 3000);
        }
      } catch (error) {
        setStatus('Error: ' + error.message);
        addToast('Login failed', 'error');
        setTimeout(() => navigate('/account/login'), 3000);
      }
    }
    processCallback();
  }, []);

  return (
    <section style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '1rem',
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid rgba(255,255,255,0.1)',
        borderTopColor: 'var(--accent, #fff)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p className="font-wide text-uppercase" style={{ opacity: 0.5, letterSpacing: '0.2em' }}>
        {status}
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </section>
  );
};

export default OAuthCallbackPage;
