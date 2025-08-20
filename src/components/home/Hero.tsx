import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import iustImg from '../../iust.jpg';

const Hero = () => {
  return (
    <section className="bg-gradient-to-br from-primary-500 to-secondary-500 text-white py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          <motion.div 
            className="lg:w-1/2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Welcome to Student Connect Hub
            </h1>
            <p className="text-lg text-gray-100 mb-8">
              Empowering minds, fostering innovation, and creating leaders for tomorrow. 
              Join us in the pursuit of knowledge and excellence.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/register" 
                className="bg-accent-500 hover:bg-accent-600 text-secondary-500 font-bold px-6 py-3 rounded-md transition-colors"
              >
                Join Student Connect Hub
              </Link>
              <Link 
                to="/events" 
                className="bg-white hover:bg-gray-100 text-primary-500 font-bold px-6 py-3 rounded-md transition-colors"
              >
                Explore Events
              </Link>
            </div>
          </motion.div>
          <motion.div 
            className="lg:w-1/2 mt-8 lg:mt-0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="rounded-lg overflow-hidden shadow-xl">
              <img 
                src={iustImg} 
                alt="Islamic University of Science and Technology Campus" 
                className="w-full h-auto"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;