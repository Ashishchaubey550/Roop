import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Showcase.css';

gsap.registerPlugin(ScrollTrigger);

const Showcase = () => {
  const sectionRef = useRef(null);
  const imagesRef = useRef([]);

  const images = [
    '/assets/WhatsApp Image 2026-07-08 at 3.29.09 PM.jpeg',
    '/assets/WhatsApp Image 2026-07-11 at 8.50.58 AM.jpeg',
    '/assets/WhatsApp Image 2026-07-08 at 3.29.09 PM.jpeg', // Duplicating for layout
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      imagesRef.current.forEach((img, i) => {
        // Different speed based on index for parallax
        const speed = i % 2 === 0 ? 100 : -100;
        
        gsap.fromTo(img, 
          { y: speed, scale: 0.8, opacity: 0 },
          { 
            y: 0, 
            scale: 1, 
            opacity: 1,
            scrollTrigger: {
              trigger: img,
              start: "top 85%",
              end: "bottom 20%",
              scrub: 1,
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="showcase-section container" ref={sectionRef}>
      <h2 className="showcase-title font-wide text-uppercase interactive">
        VISUAL <br/><span className="text-accent">IMPACT</span>
      </h2>
      
      <div className="showcase-grid">
        {images.map((src, idx) => (
          <div 
            key={idx} 
            className={`showcase-item item-${idx} interactive`}
            ref={el => imagesRef.current[idx] = el}
          >
            <div className="image-wrapper">
              <img src={src} alt="Showcase artwork" />
            </div>
            <div className="showcase-overlay glassmorphism">
              <span className="font-wide text-uppercase">Artwork 0{idx + 1}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Showcase;
