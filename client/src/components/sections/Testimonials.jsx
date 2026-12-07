import SectionHeading from '../common/SectionHeading';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FormatQuote,
  Star,
  NavigateBefore,
  NavigateNext 
} from '@mui/icons-material';

const testimonials = [
  {
    id: 1,
    name: "James Anderson",
    role: "Bought a Model S",
    company: "Los Angeles, CA",
    rating: 5,
    quote: "I booked a test drive on Tuesday and drove home on Friday. No haggling, no surprises in the paperwork."
  },
  {
    id: 2,
    name: "Sarah Chen",
    role: "Leased a BMW i4",
    company: "Pasadena, CA",
    rating: 5,
    quote: "Comparing lease and finance side by side made the decision easy. The team answered every question within the hour."
  },
  {
    id: 3,
    name: "Michael Rodriguez",
    role: "First-time buyer",
    company: "Long Beach, CA",
    rating: 5,
    quote: "Being able to track my order and documents in one place took the stress out of buying my first car."
  }
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset, velocity) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection) => {
    setDirection(newDirection);
    setActiveIndex((prev) => (prev + newDirection + testimonials.length) % testimonials.length);
  };

  return (
    <section id="stories" className="scroll-mt-20 py-24 bg-background-dark relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-default to-background-dark opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary-light/20 via-transparent to-transparent" />

      <div className="container relative z-10">
        <SectionHeading eyebrow="Customer stories" title="Drivers who found their match" subtitle="Real buyers on what it was like to find, finance and pick up their car." className="mb-14" />

        <div className="relative mx-auto h-[460px] max-w-4xl sm:h-[330px]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={activeIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 }
              }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={1}
              onDragEnd={(e, { offset, velocity }) => {
                const swipe = swipePower(offset.x, velocity.x);
                if (swipe < -swipeConfidenceThreshold) {
                  paginate(1);
                } else if (swipe > swipeConfidenceThreshold) {
                  paginate(-1);
                }
              }}
              className="absolute w-full"
            >
              <div className="rounded-2xl border border-border bg-background-default p-8 shadow-card md:p-12">
                <FormatQuote className="text-primary-light w-16 h-16 mb-6 opacity-50" />
                
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div aria-hidden="true" className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-light to-primary-dark text-3xl font-bold text-white shadow-glow">
                    {testimonials[activeIndex].name.split(' ').map(p => p[0]).join('').slice(0, 2)}
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-lg md:text-xl leading-relaxed text-text-primary mb-6">
                      "{testimonials[activeIndex].quote}"
                    </p>
                    
                    <div className="flex items-center gap-2 mb-4">
                      {[...Array(testimonials[activeIndex].rating)].map((_, i) => (
                        <Star key={i} className="text-accent w-5 h-5" />
                      ))}
                    </div>
                    
                    <h3 className="text-xl font-semibold text-text-primary">
                      {testimonials[activeIndex].name}
                    </h3>
                    <p className="text-primary-light">
                      {testimonials[activeIndex].role}
                    </p>
                    <p className="text-text-secondary">
                      {testimonials[activeIndex].company}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => paginate(-1)}
              className="p-2 rounded-full bg-background-light/30 backdrop-blur-sm hover:bg-background-light/50 transition-colors"
            >
              <NavigateBefore className="text-text-primary w-8 h-8" />
            </motion.button>
            
            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === activeIndex 
                      ? 'bg-primary-light' 
                      : 'bg-text-primary/20 hover:bg-text-primary/40'
                  }`}
                />
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => paginate(1)}
              className="p-2 rounded-full bg-background-light/30 backdrop-blur-sm hover:bg-background-light/50 transition-colors"
            >
              <NavigateNext className="text-text-primary w-8 h-8" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials; 