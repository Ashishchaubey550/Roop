import SEO from '../components/SEO';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import Lookbook from '../components/Lookbook';
import CategoryBanners from '../components/CategoryBanners';
import ProductGrid from '../components/ProductGrid';
import FeaturesStrip from '../components/FeaturesStrip';

const HomePage = () => (
  <>
    <SEO
      title={null}
      description="ROOP — Premium printed oversized and regular fit t-shirts. Bold Gen Z streetwear with worldwide shipping. Free delivery on orders above ₹999."
      url="https://roop-alpha.vercel.app/"
    />
    <Hero />
    <Marquee />
    <Lookbook />
    <CategoryBanners
      title="OVERSIZE CLASSICS"
      subtitle="Our Signature Fit"
      imageSrc="/assets/Website_Banners-20260714T181454Z-1-001/Website_Banners/LSC_Banner_1200x720.png"
      link="/shop/oversize"
    />
    <ProductGrid />
    <CategoryBanners
      title="REGULAR FIT"
      subtitle="Timeless Essentials"
      imageSrc="/assets/Website_Banners-20260714T181454Z-1-001/Website_Banners/SSC_Banner_1200x720.png"
      link="/shop/regular"
    />
    <FeaturesStrip />
  </>
);

export default HomePage;
