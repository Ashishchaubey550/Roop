import './FeaturesStrip.css';

const FeaturesStrip = () => {
  const features = [
    { icon: "✦", title: "FREE SHIPPING", desc: "On orders above ₹999" },
    { icon: "◉", title: "PREMIUM COTTON", desc: "220 GSM heavy fabric" },
    { icon: "↻", title: "EASY RETURNS", desc: "7-day hassle free" },
    { icon: "◈", title: "SECURE PAYMENT", desc: "100% encrypted" },
  ];

  return (
    <section className="features-strip">
      <div className="container-wide">
        <div className="features-strip__grid">
          {features.map((f, idx) => (
            <div key={idx} className="feature-item interactive">
              <span className="feature-item__icon">{f.icon}</span>
              <div className="feature-item__text">
                <h4 className="font-wide text-uppercase">{f.title}</h4>
                <p className="text-muted">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesStrip;
