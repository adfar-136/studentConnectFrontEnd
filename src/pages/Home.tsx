import { Helmet } from '../components/utils/Helmet';
import Hero from '../components/home/Hero';
import AboutSection from '../components/home/AboutSection';
import FeaturedEvents from '../components/home/FeaturedEvents';

const Home = () => {
  return (
    <>
      <Helmet title="Home - Student Connect Hub" />
      <Hero />
      <AboutSection />
      <FeaturedEvents />
    </>
  );
};

export default Home;