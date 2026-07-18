import { Link } from 'react-router-dom';
import './AccountPage.css';

const AccountPage = () => {
  return (
    <section className="account-page">
      <div className="container-wide">
        <h1 className="account-page__title font-wide text-uppercase">MY ACCOUNT</h1>
        <div className="account-page__layout">
          <div className="account-page__sidebar">
            <div className="account-page__avatar"><span className="font-wide">RP</span></div>
            <h3 className="font-body">ROOP User</h3>
            <p className="text-muted">user@roop.com</p>
            <nav className="account-page__nav">
              <a className="account-nav-link active interactive">Profile</a>
              <a className="account-nav-link interactive">Orders</a>
              <Link to="/wishlist" className="account-nav-link interactive">Wishlist</Link>
              <a className="account-nav-link interactive">Addresses</a>
              <Link to="/account/login" className="account-nav-link interactive text-muted">Sign Out</Link>
            </nav>
          </div>
          <div className="account-page__content">
            <div className="account-section glassmorphism">
              <h3 className="font-wide text-uppercase">PROFILE DETAILS</h3>
              <div className="account-form-grid">
                <div className="account-field"><label className="text-muted font-body text-uppercase">Full Name</label><input type="text" defaultValue="ROOP User" /></div>
                <div className="account-field"><label className="text-muted font-body text-uppercase">Email</label><input type="email" defaultValue="user@roop.com" /></div>
                <div className="account-field"><label className="text-muted font-body text-uppercase">Phone</label><input type="tel" defaultValue="+91 98765 43210" /></div>
              </div>
              <button className="account-save-btn font-wide text-uppercase interactive">SAVE CHANGES</button>
            </div>
            <div className="account-section glassmorphism">
              <h3 className="font-wide text-uppercase">RECENT ORDERS</h3>
              <div className="account-empty-state">
                <p className="text-muted">No orders yet. Start shopping to see your orders here.</p>
                <Link to="/shop" className="account-shop-link interactive text-accent font-body text-uppercase">EXPLORE SHOP →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccountPage;
