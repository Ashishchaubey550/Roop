import { Link } from 'react-router-dom';
import './InfoPages.css';

const ShippingPage = () => {
  return (
    <section className="info-page">
      <div className="container-wide">
        <div className="info-page__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link><span className="info-page__sep">→</span><span>Shipping</span>
        </div>
        <h1 className="info-page__title font-wide text-uppercase">SHIPPING INFO</h1>
        <p className="info-page__intro text-muted">We ship worldwide from India. All orders are carefully packed to ensure your premium tees arrive in perfect condition.</p>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">DOMESTIC SHIPPING</h2>
          <div className="size-table-wrapper">
            <table className="size-table">
              <thead>
                <tr><th className="font-body text-uppercase">Method</th><th className="font-body text-uppercase">Delivery</th><th className="font-body text-uppercase">Cost</th></tr>
              </thead>
              <tbody>
                <tr><td>Standard</td><td>5-7 Business Days</td><td>₹99 (Free above ₹999)</td></tr>
                <tr><td>Express</td><td>2-3 Business Days</td><td>₹199</td></tr>
                <tr><td>Same Day</td><td>Within 24 hours</td><td>₹399 (Select cities)</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">INTERNATIONAL SHIPPING</h2>
          <div className="size-table-wrapper">
            <table className="size-table">
              <thead>
                <tr><th className="font-body text-uppercase">Region</th><th className="font-body text-uppercase">Delivery</th><th className="font-body text-uppercase">Cost</th></tr>
              </thead>
              <tbody>
                <tr><td>Asia Pacific</td><td>7-10 Business Days</td><td>₹499</td></tr>
                <tr><td>North America</td><td>10-14 Business Days</td><td>₹799</td></tr>
                <tr><td>Europe</td><td>10-14 Business Days</td><td>₹799</td></tr>
                <tr><td>Rest of World</td><td>14-21 Business Days</td><td>₹999</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">IMPORTANT NOTES</h2>
          <div className="info-notes">
            <div className="info-note glassmorphism"><span className="info-note__icon">📦</span><div><h4 className="font-body text-uppercase">Order Tracking</h4><p className="text-muted">All orders include tracking. You'll receive a tracking link via email once your order ships.</p></div></div>
            <div className="info-note glassmorphism"><span className="info-note__icon">🌍</span><div><h4 className="font-body text-uppercase">Customs & Duties</h4><p className="text-muted">International orders may be subject to import duties and taxes. These are the responsibility of the recipient.</p></div></div>
            <div className="info-note glassmorphism"><span className="info-note__icon">⚡</span><div><h4 className="font-body text-uppercase">Processing Time</h4><p className="text-muted">Orders are processed within 1-2 business days. Limited edition items may take 3-5 days.</p></div></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ShippingPage;
