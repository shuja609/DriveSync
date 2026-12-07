import SectionHeading from '../common/SectionHeading';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Speed, 
  LocalGasStation, 
  Settings 
} from '@mui/icons-material';

const cars = [
  {
    id: 1,
    name: "Tesla Model S",
    category: "Electric",
    price: "$89,990",
    specs: {
      speed: "2.4s 0-60 mph",
      range: "405 miles",
      power: "1,020 hp"
    },
    image: "/images/cars/Tesla-Model-S.jpg"
  },
  {
    id: 2,
    name: "Porsche 911 GT3",
    category: "Sports",
    price: "$169,700",
    specs: {
      speed: "3.2s 0-60 mph",
      range: "290 miles",
      power: "502 hp"
    },
    image: "/images/hero-bg.jpg"
  },
  {
    id: 3,
    name: "BMW iX",
    category: "Electric SUV",
    price: "$84,100",
    specs: {
      speed: "4.6s 0-60 mph",
      range: "324 miles",
      power: "516 hp"
    },
    image: "/images/hero-bg.jpg"
  },
  {
    id: 4,
    name: "Mercedes-AMG GT",
    category: "Luxury Sports",
    price: "$118,600",
    specs: {
      speed: "3.1s 0-60 mph",
      range: "280 miles",
      power: "577 hp"
    },
    image: "/images/hero-bg.jpg"
  },
  {
    id: 5,
    name: "Lucid Air",
    category: "Electric",
    price: "$87,400",
    specs: {
      speed: "3.0s 0-60 mph",
      range: "516 miles",
      power: "800 hp"
    },
    image: "/images/hero-bg.jpg"
  }
];

const Showcase = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextCar = () => {
    setActiveIndex((prev) => (prev + 1) % cars.length);
  };

  const prevCar = () => {
    setActiveIndex((prev) => (prev - 1 + cars.length) % cars.length);
  };

  return (
    <section className="py-24 bg-background-default relative overflow-hidden">
      <div className="container">
        <SectionHeading eyebrow="Featured" title="This week's highlights" subtitle="Discover our exclusive collection of premium vehicles" className="mb-14" />

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border sm:aspect-video"
            >
              <img
                src={cars[activeIndex].image}
                alt={cars[activeIndex].name}
                className="w-full h-full object-cover"
              />
              
              {/* Car Info Overlay */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background-dark via-background-dark/80 to-transparent p-5 pt-16 sm:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="mb-2 text-2xl font-bold text-white sm:text-3xl">
                      {cars[activeIndex].name}
                    </h3>
                    <p className="mb-4 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white backdrop-blur">
                      {cars[activeIndex].category}
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm sm:text-base">
                      <div className="flex items-center">
                        <Speed className="text-white/70 mr-2" />
                        <span className="text-white/85">
                          {cars[activeIndex].specs.speed}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <LocalGasStation className="text-white/70 mr-2" />
                        <span className="text-white/85">
                          {cars[activeIndex].specs.range}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <Settings className="text-white/70 mr-2" />
                        <span className="text-white/85">
                          {cars[activeIndex].specs.power}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-white sm:text-4xl">
                    {cars[activeIndex].price}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <button
            onClick={prevCar}
            aria-label="Previous vehicle"
            className="absolute left-4 top-[35%] sm:top-1/2 -translate-y-1/2 bg-background-dark/50 hover:bg-background-dark/80 p-2 rounded-full backdrop-blur-sm transition-all duration-300"
          >
            <ChevronLeft className="text-text-primary w-8 h-8" />
          </button>
          <button
            onClick={nextCar}
            aria-label="Next vehicle"
            className="absolute right-4 top-[35%] sm:top-1/2 -translate-y-1/2 bg-background-dark/50 hover:bg-background-dark/80 p-2 rounded-full backdrop-blur-sm transition-all duration-300"
          >
            <ChevronRight className="text-text-primary w-8 h-8" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Showcase; 