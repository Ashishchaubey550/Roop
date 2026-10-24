import SEO from '../components/SEO';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import Lookbook from '../components/Lookbook';
import CategoryBanners from '../components/CategoryBanners';
import ProductGrid from '../components/ProductGrid';
import FeaturedProducts from '../components/FeaturedProducts';
import Testimonials from '../components/Testimonials';
import Newsletter from '../components/Newsletter';

const HomePage = () => (
  <>
    <SEO
      title={null}
      description="ROOP — Premium printed oversized and regular fit t-shirts. Bold Gen Z streetwear with worldwide shipping. Free delivery on orders above ₹999."
      url="https://roop-alpha.vercel.app/"
    />
    <Hero />
    <Marquee />
    <CategoryBanners />
    <FeaturedProducts />
    <Lookbook />
    <Testimonials />
    <Newsletter />
  </>
);

export default HomePage;
