import { useState } from 'react';
import { Link } from 'react-router-dom';
import './InfoPages.css';

const ReturnsPage = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    { q: 'Can I exchange for a different size?', a: 'Yes! We offer free size exchanges within 7 days of delivery. Simply initiate a return and mention your preferred size.' },
    { q: 'What if my item arrives damaged?', a: 'We take quality seriously. If your item arrives damaged, contact us within 48 hours with photos and we\'ll send a replacement immediately at no cost.' },
    { q: 'How long does the refund take?', a: 'Refunds are processed within 5-7 business days after we receive your returned item. The amount will be credited to your original payment method.' },
    { q: 'Do you accept returns on sale items?', a: 'Sale items are eligible for exchange only, not refunds. Limited edition items are final sale and cannot be returned.' },
    { q: 'What if the item doesn\'t fit as expected?', a: 'Check our size guide before ordering. If the fit isn\'t right, you can return or exchange within our 7-day window. We recommend sizing up for oversize fit items.' },
  ];

  return (
    <section className="info-page">
      <div className="container-wide">
        <div className="info-page__breadcrumb text-muted">
          <Link to="/" className="interactive">Home</Link><span className="info-page__sep">→</span><span>Returns</span>
        </div>
        <h1 className="info-page__title font-wide text-uppercase">RETURNS & EXCHANGES</h1>
        <p className="info-page__intro text-muted">We want you to love your ROOP pieces. If something isn't right, we've made returns easy and hassle-free.</p>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">RETURN PROCESS</h2>
          <div className="return-steps">
            <div className="return-step glassmorphism">
              <div className="return-step__num font-wide">01</div>
              <h3 className="font-body text-uppercase">INITIATE RETURN</h3>
              <p className="text-muted">Email us at returns@roop.com with your order number and reason for return within 7 days of delivery.</p>
            </div>
            <div className="return-step glassmorphism">
              <div className="return-step__num font-wide">02</div>
              <h3 className="font-body text-uppercase">PACK & SHIP</h3>
              <p className="text-muted">Pack the item in its original packaging. We'll send you a prepaid return label via email.</p>
            </div>
            <div className="return-step glassmorphism">
              <div className="return-step__num font-wide">03</div>
              <h3 className="font-body text-uppercase">GET REFUNDED</h3>
              <p className="text-muted">Once we receive and inspect the item, your refund will be processed within 5-7 business days.</p>
            </div>
          </div>
        </div>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">RETURN CONDITIONS</h2>
          <div className="info-notes">
            <div className="info-note glassmorphism"><span className="info-note__icon">✓</span><div><h4 className="font-body text-uppercase">Within 7 Days</h4><p className="text-muted">Returns must be initiated within 7 days of delivery date.</p></div></div>
            <div className="info-note glassmorphism"><span className="info-note__icon">✓</span><div><h4 className="font-body text-uppercase">Unworn & Unwashed</h4><p className="text-muted">Items must be in original condition with tags attached.</p></div></div>
            <div className="info-note glassmorphism"><span className="info-note__icon">✓</span><div><h4 className="font-body text-uppercase">Original Packaging</h4><p className="text-muted">Please return items in their original ROOP packaging.</p></div></div>
          </div>
        </div>

        <div className="info-page__section">
          <h2 className="font-wide text-uppercase info-page__section-title">FAQ</h2>
          <div className="info-faq">
            {faqs.map((faq, idx) => (
              <div key={idx} className={`info-faq__item ${openFaq === idx ? 'open' : ''}`}>
                <button className="info-faq__question interactive font-body" onClick={() => setOpenFaq(openFaq === idx ? null : idx)}>
                  <span>{faq.q}</span>
                  <span className="info-faq__icon">{openFaq === idx ? '−' : '+'}</span>
                </button>
                {openFaq === idx && <div className="info-faq__answer text-muted"><p>{faq.a}</p></div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReturnsPage;
