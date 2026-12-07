import SectionHeading from '../common/SectionHeading';
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Speed, 
  Security, 
  Analytics, 
  CloudSync, 
  Support, 
  Inventory 
} from '@mui/icons-material';

const features = [
  {
    icon: <Speed className="w-12 h-12" />,
    title: "Inspected and certified",
    description: "Every vehicle passes a multi-point inspection and comes with a full history report."
  },
  {
    icon: <Security className="w-12 h-12" />,
    title: "Transparent pricing",
    description: "The price you see is the price you pay, with lease and finance options side by side."
  },
  {
    icon: <Analytics className="w-12 h-12" />,
    title: "Test drives on your schedule",
    description: "Pick a time online and we will have the car ready, or bring it to your door."
  },
  {
    icon: <CloudSync className="w-12 h-12" />,
    title: "Save and compare",
    description: "Shortlist cars, compare specs and get notified when something changes."
  },
  {
    icon: <Support className="w-12 h-12" />,
    title: "Real people, fast answers",
    description: "Ask our sales team or the AI assistant anything about a car, any time."
  },
  {
    icon: <Inventory className="w-12 h-12" />,
    title: "Track your order",
    description: "Follow payment, paperwork and delivery from one dashboard."
  }
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { 
    opacity: 0, 
    y: 20 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

const Features = () => {
  return (
    <section id="features" className="scroll-mt-20 py-24 bg-background-dark relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-default to-background-dark opacity-50" />

      <div className="container relative z-10">
        <SectionHeading eyebrow="Why DriveSync" title="Everything you need to buy with confidence" subtitle="From the first search to the day you drive away, every step is clear and quick." className="mb-14" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group relative hover:cursor-pointer bg-background-light/50 backdrop-blur-sm rounded-xl p-6 hover:bg-background-light transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary-light/10 to-secondary-light/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="relative z-10"
              >
                <div className="text-primary-light mb-4 transform group-hover:scale-105 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-text-primary">
                  {feature.title}
                </h3>
                <p className="text-text-secondary">
                  {feature.description}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Features; 