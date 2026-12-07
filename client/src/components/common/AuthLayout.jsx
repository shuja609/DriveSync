import React from 'react';
import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';
import Logo from './Logo';

const POINTS = [
    'Save cars and get price-drop alerts',
    'Book test drives in two clicks',
    'Track orders and documents in one place'
];

// Split layout: brand panel (large screens) + form column. Used by every auth page.
const AuthLayout = ({ children, title, subtitle }) => (
    <div className="grid min-h-screen bg-background-dark lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden lg:block">
            <img src="/images/cars/Tesla-Model-S.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/70 to-background-dark/30" />
            <div className="relative flex h-full flex-col justify-between p-12">
                <Logo />
                <div className="max-w-md">
                    <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
                        Your next car is one search away.
                    </h2>
                    <ul className="mt-8 space-y-3">
                        {POINTS.map(p => (
                            <li key={p} className="flex items-center gap-3 text-text-primary">
                                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary-light/20 text-primary-light">
                                    <FiCheck className="h-3.5 w-3.5" />
                                </span>
                                {p}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </aside>

        <main className="flex items-center justify-center px-4 py-12 sm:px-8">
            <div className="w-full max-w-md">
                <div className="mb-10 lg:hidden"><Logo /></div>
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    <h1 className="text-3xl font-bold tracking-tight text-text-primary">{title}</h1>
                    {subtitle && <p className="mt-2 text-text-secondary">{subtitle}</p>}
                </motion.div>
                {children}
            </div>
        </main>
    </div>
);

export default AuthLayout;
