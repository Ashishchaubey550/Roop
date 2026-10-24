import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getUserOrders } from '../services/orderService';
import { getUserAddresses, addAddress, deleteAddress, setDefaultAddress } from '../services/addressService';
import './AccountPage.css';

const STATUS_COLORS = {
  confirmed: '#60a5fa', processing: '#fbbf24', shipped: '#a78bfa', delivered: '#34d399', cancelled: '#f87171',
};
const PAYMENT_BADGES = {
  cod: { label: 'COD', color: '#fbbf24' }, pending: { label: 'Pending', color: '#f97316' },
  paid: { label: 'Paid', color: '#34d399' }, failed: { label: 'Failed', color: '#f87171' },
};

const EMPTY_ADDRESS = { label: 'Home', firstName: '', lastName: '', phone: '', address: '', city: '', state: '', pincode: '', isDefault: false };

const AccountPage = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({ ...EMPTY_ADDRESS });

  useEffect(() => {
    if (!user) { navigate('/account/login'); return; }

    async function fetchData() {
      setIsLoading(true);
      try {
        const [userOrders, userAddresses] = await Promise.all([
          getUserOrders(user._id),
          getUserAddresses(user._id),
        ]);
        setOrders(userOrders);
        setAddresses(userAddresses);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [user, navigate]);

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    addToast('Signed out successfully', 'success');
    navigate('/');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addressForm.firstName || !addressForm.address || !addressForm.city || !addressForm.pincode || !addressForm.phone) {
      addToast('Please fill all required fields', 'error'); return;
    }
    try {
      const newAddr = await addAddress(user._id, {
        ...addressForm,
        isDefault: addresses.length === 0, // First address is always default
      });
      setAddresses(prev => [...prev, newAddr]);
      setAddressForm({ ...EMPTY_ADDRESS });
      setShowAddressForm(false);
      addToast('Address saved!', 'success');
    } catch {
      addToast('Failed to save address', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await deleteAddress(id);
      setAddresses(prev => prev.filter(a => a._id !== id));
      addToast('Address removed', 'success');
    } catch {
      addToast('Failed to remove address', 'error');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(user._id, id);
      setAddresses(prev => prev.map(a => ({ ...a, isDefault: a._id === id })));
      addToast('Default address updated', 'success');
    } catch {
      addToast('Failed to update default', 'error');
    }
  };

  if (!user) return null;

  const initials = `${user.profile?.nickname?.[0] || user.loginEmail?.[0] || 'U'}`.toUpperCase();
  const displayName = user.profile?.nickname || user.loginEmail?.split('@')[0] || 'ROOP User';
  const formatDate = (d) => { try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; } };

  return (
    <section className="account-page">
      <div className="container-wide">
        <h1 className="account-page__title font-wide text-uppercase">MY ACCOUNT</h1>
        <div className="account-page__layout">
          {/* Sidebar */}
          <div className="account-page__sidebar">
            <div className="account-page__avatar"><span className="font-wide">{initials}</span></div>
            <h3 className="font-body">{displayName}</h3>
            <p className="text-muted">{user.loginEmail}</p>
            <nav className="account-page__nav">
              {['profile', 'orders', 'addresses'].map(tab => (
                <a key={tab} className={`account-nav-link interactive ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                  {tab === 'profile' && 'Profile'}
                  {tab === 'orders' && <>Orders {orders.length > 0 && <span style={{opacity: 0.5, fontSize: '0.8em'}}>({orders.length})</span>}</>}
                  {tab === 'addresses' && <>Addresses {addresses.length > 0 && <span style={{opacity: 0.5, fontSize: '0.8em'}}>({addresses.length})</span>}</>}
                </a>
              ))}
              <Link to="/wishlist" className="account-nav-link interactive">Wishlist</Link>
              <a href="#" onClick={handleLogout} className="account-nav-link interactive text-muted">Sign Out</a>
            </nav>
          </div>

          {/* Content */}
          <div className="account-page__content">
            {/* Profile */}
            {activeTab === 'profile' && (
              <div className="account-section glassmorphism">
                <h3 className="font-wide text-uppercase">PROFILE DETAILS</h3>
                <div className="account-form-grid">
                  <div className="account-field"><label className="text-muted font-body text-uppercase">Full Name</label><input type="text" defaultValue={displayName} disabled /></div>
                  <div className="account-field"><label className="text-muted font-body text-uppercase">Email</label><input type="email" defaultValue={user.loginEmail} disabled /></div>
                  <div className="account-field"><label className="text-muted font-body text-uppercase">Member Since</label><input type="text" defaultValue={formatDate(user._createdDate)} disabled /></div>
                </div>
              </div>
            )}

            {/* Orders */}
            {activeTab === 'orders' && (
              <div className="account-section glassmorphism">
                <h3 className="font-wide text-uppercase">MY ORDERS</h3>
                {isLoading ? <p className="text-muted">Loading orders...</p> : orders.length > 0 ? (
                  <div className="account-orders-list">
                    {orders.map(order => (
                      <div key={order._id || order.orderId} className="account-order-card">
                        <div className="account-order-header">
                          <div>
                            <span className="font-wide" style={{fontSize: '1.05rem'}}>{order.orderId}</span>
                            <span className="text-muted" style={{display: 'block', fontSize: '0.8rem', marginTop: '0.25rem'}}>{formatDate(order.createdAt || order._createdDate)}</span>
                          </div>
                          <div style={{textAlign: 'right'}}>
                            <span className="font-wide" style={{fontSize: '1.1rem'}}>₹{(order.totalAmount || 0).toLocaleString('en-IN')}</span>
                            <div style={{display: 'flex', gap: '0.5rem', marginTop: '0.3rem', justifyContent: 'flex-end'}}>
                              <span style={{backgroundColor: STATUS_COLORS[order.orderStatus] || '#888', color: '#000', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase'}}>{order.orderStatus || 'confirmed'}</span>
                              <span style={{backgroundColor: PAYMENT_BADGES[order.paymentStatus]?.color || '#888', color: '#000', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase'}}>{PAYMENT_BADGES[order.paymentStatus]?.label || order.paymentStatus}</span>
                            </div>
                          </div>
                        </div>
                        <div className="account-order-items">
                          {(order.items || []).slice(0, 3).map((item, idx) => (
                            <div key={idx} className="account-order-item">
                              {item.image && <img src={item.image} alt={item.name} style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px'}} />}
                              <div style={{flex: 1}}><span className="font-body" style={{fontSize: '0.85rem'}}>{item.name}</span><span className="text-muted" style={{display: 'block', fontSize: '0.75rem'}}>{item.size} / {item.color} × {item.quantity}</span></div>
                              <span className="font-wide" style={{fontSize: '0.85rem'}}>₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="account-empty-state"><p className="text-muted">No orders yet.</p><Link to="/shop" className="account-shop-link interactive text-accent font-body text-uppercase">EXPLORE SHOP →</Link></div>
                )}
              </div>
            )}

            {/* Addresses */}
            {activeTab === 'addresses' && (
              <div className="account-section glassmorphism">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                  <h3 className="font-wide text-uppercase" style={{margin: 0}}>SAVED ADDRESSES</h3>
                  <button className="interactive font-body text-uppercase" onClick={() => setShowAddressForm(!showAddressForm)}
                    style={{background: 'none', border: '1px solid rgba(255,255,255,0.2)', color: 'inherit', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', letterSpacing: '0.05em'}}>
                    {showAddressForm ? '✕ CANCEL' : '+ ADD NEW'}
                  </button>
                </div>

                {/* Add Address Form */}
                {showAddressForm && (
                  <form onSubmit={handleAddAddress} style={{padding: '1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.08)'}}>
                    <div style={{display: 'flex', gap: '0.75rem', marginBottom: '0.75rem'}}>
                      {['Home', 'Work', 'Other'].map(label => (
                        <button key={label} type="button" onClick={() => setAddressForm(p => ({...p, label}))}
                          style={{padding: '0.4rem 1rem', borderRadius: '20px', border: '1px solid', borderColor: addressForm.label === label ? 'var(--color-accent, #d4a853)' : 'rgba(255,255,255,0.15)', background: addressForm.label === label ? 'rgba(212,168,83,0.15)' : 'transparent', color: 'inherit', cursor: 'pointer', fontSize: '0.8rem'}}>
                          {label === 'Home' ? '🏠' : label === 'Work' ? '💼' : '📍'} {label}
                        </button>
                      ))}
                    </div>
                    <div className="checkout-form__grid">
                      <div className="checkout-field"><label className="text-muted font-body text-uppercase">Name *</label><input type="text" value={addressForm.firstName} onChange={e => setAddressForm(p => ({...p, firstName: e.target.value}))} placeholder="Full name" /></div>
                      <div className="checkout-field"><label className="text-muted font-body text-uppercase">Phone *</label><input type="tel" value={addressForm.phone} onChange={e => setAddressForm(p => ({...p, phone: e.target.value}))} placeholder="+91 9876543210" /></div>
                      <div className="checkout-field checkout-field--full"><label className="text-muted font-body text-uppercase">Address *</label><input type="text" value={addressForm.address} onChange={e => setAddressForm(p => ({...p, address: e.target.value}))} placeholder="House no., Street, Area" /></div>
                      <div className="checkout-field"><label className="text-muted font-body text-uppercase">City *</label><input type="text" value={addressForm.city} onChange={e => setAddressForm(p => ({...p, city: e.target.value}))} /></div>
                      <div className="checkout-field"><label className="text-muted font-body text-uppercase">State</label><input type="text" value={addressForm.state} onChange={e => setAddressForm(p => ({...p, state: e.target.value}))} /></div>
                      <div className="checkout-field"><label className="text-muted font-body text-uppercase">Pincode *</label><input type="text" value={addressForm.pincode} onChange={e => setAddressForm(p => ({...p, pincode: e.target.value}))} /></div>
                    </div>
                    <button type="submit" className="auth-submit font-wide text-uppercase interactive" style={{marginTop: '1rem', width: '100%'}}>SAVE ADDRESS</button>
                  </form>
                )}

                {/* Address List */}
                {isLoading ? <p className="text-muted">Loading...</p> : addresses.length > 0 ? (
                  <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem'}}>
                    {addresses.map(addr => (
                      <div key={addr._id} style={{padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: addr.isDefault ? '1px solid var(--color-accent, #d4a853)' : '1px solid rgba(255,255,255,0.06)', position: 'relative'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem'}}>
                          <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center'}}>
                            <span style={{fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                              {addr.label === 'Home' ? '🏠' : addr.label === 'Work' ? '💼' : '📍'} {addr.label}
                            </span>
                            {addr.isDefault && <span style={{fontSize: '0.65rem', background: 'var(--color-accent, #d4a853)', color: '#000', padding: '0.1rem 0.4rem', borderRadius: '3px', fontWeight: 700}}>DEFAULT</span>}
                          </div>
                          <div style={{display: 'flex', gap: '0.75rem'}}>
                            {!addr.isDefault && (
                              <button onClick={() => handleSetDefault(addr._id)} className="interactive text-muted" style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: 'inherit', textDecoration: 'underline'}}>Set Default</button>
                            )}
                            <button onClick={() => handleDeleteAddress(addr._id)} className="interactive" style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#f87171'}}>Remove</button>
                          </div>
                        </div>
                        <p style={{margin: '0 0 0.2rem', fontSize: '0.9rem'}}>{addr.firstName} {addr.lastName}</p>
                        <p className="text-muted" style={{margin: '0 0 0.15rem', fontSize: '0.85rem'}}>{addr.address}</p>
                        <p className="text-muted" style={{margin: '0 0 0.15rem', fontSize: '0.85rem'}}>{addr.city}{addr.state ? `, ${addr.state}` : ''} - {addr.pincode}</p>
                        <p className="text-muted" style={{margin: 0, fontSize: '0.85rem'}}>📞 {addr.phone}</p>
                      </div>
                    ))}
                  </div>
                ) : !showAddressForm ? (
                  <div className="account-empty-state">
                    <p className="text-muted">No saved addresses. Add one for faster checkout!</p>
                    <button onClick={() => setShowAddressForm(true)} className="account-shop-link interactive text-accent font-body text-uppercase" style={{background: 'none', border: 'none', cursor: 'pointer'}}>+ ADD ADDRESS</button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccountPage;
