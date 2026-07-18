import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CategoryBanners.css';

gsap.registerPlugin(ScrollTrigger);

const CategoryBanners = ({ title, subtitle, imageSrc, link = '/shop' }) => {
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(imageRef.current, {
        y: "15%",
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        }
      });

      gsap.fromTo(textRef.current,
        { y: 60, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            end: "center center",
            scrub: true,
          }
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="cat-banner" ref={containerRef}>
      <div
        className="cat-banner__bg"
        ref={imageRef}
        style={{ backgroundImage: `url('${imageSrc}')` }}
      />
      <div className="cat-banner__overlay" />
      <div className="cat-banner__content" ref={textRef}>
        {subtitle && <span className="cat-banner__subtitle font-body text-uppercase">{subtitle}</span>}
        <h2 className="cat-banner__title font-wide text-uppercase">{title}</h2>
        <Link to={link} className="cat-banner__cta font-wide text-uppercase interactive">
          EXPLORE →
        </Link>
      </div>
    </section>
  );
};

export default CategoryBanners;
