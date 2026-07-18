import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Lookbook.css';

gsap.registerPlugin(ScrollTrigger);

const Lookbook = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const cardsRef = useRef([]);

  const looks = [
    { 
      img: '/assets/Models_Front_Mockups-20260714T190139Z-1-001/Models_Front_Mockups/a_give_her_this_brand_.jpeg', 
      title: 'STREET READY', 
      desc: 'Oversize / Front Print' 
    },
    { 
      img: '/assets/Models_BACK_Mockups-20260714T190054Z-1-001/Models_BACK_Mockups/WebMockup_001.png', 
      title: 'BACK DETAIL', 
      desc: 'Full Back Graphic' 
    },
    { 
      img: '/assets/Models_Front_Mockups-20260714T190139Z-1-001/Models_Front_Mockups/a_give_this_guy_this_b.png', 
      title: 'URBAN CORE', 
      desc: 'Oversized / Premium Cotton' 
    },
    { 
      img: '/assets/Models_BACK_Mockups-20260714T190054Z-1-001/Models_BACK_Mockups/WebMockup_002.png', 
      title: 'ART PIECE', 
      desc: 'Statement Back Print' 
    },
    { 
      img: '/assets/Models_Front_Mockups-20260714T190139Z-1-001/Models_Front_Mockups/MALE_MOdel5.png', 
      title: 'BOLD TYPE', 
      desc: 'Oversize / Limited Edition' 
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate cards in with stagger
      gsap.fromTo(
        cardsRef.current,
        { y: 80, opacity: 0, scale: 0.92 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.12,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          }
        }
      );

      // Parallax: the track slides left slightly as you scroll past the section
      const track = trackRef.current;
      if (track) {
        const overflow = track.scrollWidth - track.parentElement.offsetWidth;
        if (overflow > 0) {
          gsap.to(track, {
            x: () => -overflow,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            }
          });
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="lookbook" id="lookbook" ref={sectionRef}>
      {/* Section Header */}
      <div className="lookbook__header container-wide">
        <div className="lookbook__header-left">
          <span className="lookbook__label text-uppercase font-body text-muted">— Editorial</span>
          <h2 className="lookbook__title font-wide text-uppercase">THE LOOKBOOK</h2>
        </div>
        <div className="lookbook__header-right">
          <p className="lookbook__desc text-muted">
            Our latest collection on real models. Scroll through<br />the editorial shots to see each piece in motion.
          </p>
          <Link to="/shop" className="lookbook__view-all font-body text-uppercase interactive">
            VIEW ALL →
          </Link>
        </div>
      </div>

      {/* Scrollable Track */}
      <div className="lookbook__viewport">
        <div className="lookbook__track" ref={trackRef}>
          {looks.map((look, idx) => (
            <div 
              key={idx} 
              className="lookbook__card interactive"
              ref={el => cardsRef.current[idx] = el}
            >
              <div className="lookbook__img-wrapper">
                <img src={look.img} alt={look.title} loading="lazy" />
              </div>
              <div className="lookbook__card-info">
                <span className="lookbook__card-number text-muted font-body">0{idx + 1}</span>
                <h3 className="font-wide text-uppercase">{look.title}</h3>
                <p className="text-muted">{look.desc}</p>
                <Link to="/shop" className="lookbook__card-cta font-body text-uppercase interactive">SHOP THIS LOOK →</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Lookbook;
