import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import Lookbook from '../components/Lookbook';
import CategoryBanners from '../components/CategoryBanners';
import ProductGrid from '../components/ProductGrid';
import FeaturesStrip from '../components/FeaturesStrip';

const HomePage = () => {
  return (
    <>
      {/* 1. Hero with HeroBanner.png */}
      <Hero />

      {/* 2. Marquee strip */}
      <Marquee />

      {/* 3. Editorial Lookbook (horizontal pinned scroll) */}
      <Lookbook />

      {/* 4. Category Banner — Oversize */}
      <CategoryBanners
        title="OVERSIZE CLASSICS"
        subtitle="Our Signature Fit"
        imageSrc="/assets/Website_Banners-20260714T181454Z-1-001/Website_Banners/LSC_Banner_1200x720.png"
        link="/shop/oversize"
      />

      {/* 5. Product Grid */}
      <ProductGrid />

      {/* 6. Category Banner — Regular */}
      <CategoryBanners
        title="REGULAR FIT"
        subtitle="Timeless Essentials"
        imageSrc="/assets/Website_Banners-20260714T181454Z-1-001/Website_Banners/SSC_Banner_1200x720.png"
        link="/shop/regular"
      />

      {/* 7. Features Strip */}
      <FeaturesStrip />
    </>
  );
};

export default HomePage;
