import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './Marquee.css';

const Marquee = ({ text = "NEW ARRIVALS — OVERSIZE FIT — FREE SHIPPING — PREMIUM PRINTS" }) => {
  const textRef = useRef(null);

  useEffect(() => {
    const totalWidth = textRef.current.offsetWidth / 2;

    gsap.to(textRef.current, {
      x: -totalWidth,
      duration: 25,
      ease: "none",
      repeat: -1
    });
  }, []);

  const items = Array(10).fill(text);

  return (
    <section className="marquee">
      <div className="marquee__track" ref={textRef}>
        {items.map((item, index) => (
          <span key={index} className="marquee__item font-wide text-uppercase interactive">
            {item}
            <span className="marquee__separator">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
};

export default Marquee;
