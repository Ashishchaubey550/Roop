import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);
  const bgRef = useRef(null);
  const badgeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      // Staggered text entrance
      tl.fromTo(
        textRef.current.children,
        { y: 120, opacity: 0, rotationX: -90 },
        { y: 0, opacity: 1, rotationX: 0, duration: 1.4, stagger: 0.12, ease: "power4.out" }
      )
      .fromTo(
        subRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" },
        "-=0.6"
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
        "-=0.5"
      )
      .fromTo(
        badgeRef.current,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" },
        "-=0.3"
      );

      // Background parallax
      gsap.to(bgRef.current, {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
        y: "30%",
        scale: 1.15,
      });

      // Fade text on scroll
      gsap.to([textRef.current, subRef.current, ctaRef.current, badgeRef.current], {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "20% top",
          end: "bottom top",
          scrub: true,
        },
        opacity: 0,
        y: -80,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" ref={containerRef}>
      <div 
        className="hero__bg" 
        ref={bgRef}
        style={{ backgroundImage: `url('/assets/Website_Banners-20260714T181454Z-1-001/Website_Banners/HeroBanner.png')` }}
      />
      <div className="hero__overlay" />
      <div className="hero__gradient" />

      <div className="hero__content">
        <div className="hero__badge glassmorphism" ref={badgeRef}>
          <span className="hero__badge-dot" />
          <span className="text-uppercase font-body">NEW SEASON 2026</span>
        </div>

        <h1 className="hero__title font-wide text-uppercase" ref={textRef}>
          <span className="hero__word">OVERSIZE</span>
          <br />
          <span className="hero__word hero__word--outline">ESSENTIALS</span>
        </h1>

        <p className="hero__subtitle" ref={subRef}>
          Premium printed t-shirts crafted for the next generation.
          <br />
          Oversize & regular fit — worldwide shipping.
        </p>

        <div className="hero__cta-group" ref={ctaRef}>
          <Link to="/shop" className="hero__cta hero__cta--primary font-wide text-uppercase interactive">
            SHOP NOW
          </Link>
          <Link to="/#lookbook" className="hero__cta hero__cta--secondary font-wide text-uppercase interactive">
            VIEW LOOKBOOK
          </Link>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero__scroll-indicator">
        <div className="hero__scroll-line" />
        <span className="font-body text-uppercase">SCROLL</span>
      </div>
    </section>
  );
};

export default Hero;
