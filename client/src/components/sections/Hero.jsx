import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiShield, FiStar, FiTruck } from 'react-icons/fi';

const STATS = [
  { value: '120+', label: 'Vehicles in stock' },
  { value: '4.9', label: 'Average rating', icon: <FiStar className="h-4 w-4 fill-accent text-accent" /> },
  { value: '48h', label: 'Delivery, nationwide' }
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }
});

const Hero = () => (
  <section className="relative isolate flex min-h-[92vh] items-end overflow-hidden pb-16 pt-32 sm:items-center sm:pb-24">
    {/* Photo, with a gradient that keeps text legible on any crop */}
    <div className="absolute inset-0 -z-10">
      <img
        src="/images/hero-bg.jpg"
        alt=""
        className="h-full w-full object-cover object-[65%_center] sm:object-center"
        fetchpriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background-dark via-background-dark/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-transparent to-background-dark/30" />
      <div className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-primary-light/20 blur-[120px]" />
    </div>

    <div className="container">
      <div className="max-w-2xl">
        <motion.span {...fadeUp(0)} className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-primary-light" />
          New arrivals every week
        </motion.span>

        <motion.h1
          {...fadeUp(0.08)}
          className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl"
        >
          Find the car that
          <span className="block bg-gradient-to-r from-[#8EA2FF] via-primary-light to-[#B7C3FF] bg-clip-text text-transparent">
            moves you.
          </span>
        </motion.h1>

        <motion.p {...fadeUp(0.16)} className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
          Browse hand-picked performance, luxury and electric vehicles. Book a test drive in minutes,
          compare finance options, and drive away with confidence.
        </motion.p>

        <motion.div {...fadeUp(0.24)} className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/showroom"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-light px-6 font-semibold text-white shadow-glow transition-colors hover:bg-primary-dark"
          >
            Explore the showroom
            <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/#contact"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 font-semibold text-text-primary backdrop-blur transition-colors hover:bg-white/10"
          >
            Talk to sales
          </Link>
        </motion.div>

        <motion.dl {...fadeUp(0.32)} className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
          {STATS.map(s => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="flex items-center gap-1.5 text-2xl font-bold text-white sm:text-3xl">
                {s.value}
                {s.icon}
              </dd>
              <p className="mt-1 text-xs text-text-secondary sm:text-sm">{s.label}</p>
            </div>
          ))}
        </motion.dl>

        <motion.ul {...fadeUp(0.4)} className="mt-8 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary sm:flex">
          <li className="flex items-center gap-2"><FiShield className="h-4 w-4 text-primary-light" /> Certified inspections</li>
          <li className="flex items-center gap-2"><FiTruck className="h-4 w-4 text-primary-light" /> Home delivery</li>
        </motion.ul>
      </div>
    </div>
  </section>
);

export default Hero;
