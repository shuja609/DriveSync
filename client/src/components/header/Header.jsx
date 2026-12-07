import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import ProfileDropdown from './ProfileDropdown';
import NotificationsDropdown from './NotificationsDropdown';
import Logo from '../common/Logo';

const NAV = [
    { label: 'Showroom', to: '/showroom' },
    { label: 'Features', to: '/#features' },
    { label: 'Stories', to: '/#stories' },
    { label: 'Contact', to: '/#contact' }
];

// Single site header for public and signed-in visitors.
const Header = () => {
    const { user, isAuthenticated } = useAuth();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => setOpen(false), [location.pathname, location.hash]);

    const linkClass = (active) =>
        `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? 'text-text-primary bg-white/5' : 'text-text-secondary hover:text-text-primary'}`;

    const renderLink = ({ label, to }) =>
        to.includes('#') ? (
            <Link key={to} to={to} className={linkClass(location.pathname === '/' && location.hash === to.slice(1))}>
                {label}
            </Link>
        ) : (
            <NavLink key={to} to={to} className={({ isActive }) => linkClass(isActive)}>
                {label}
            </NavLink>
        );

    return (
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
                scrolled || open
                    ? 'border-b border-border bg-background-dark/80 backdrop-blur-xl'
                    : 'border-b border-transparent bg-gradient-to-b from-background-dark/70 to-transparent'
            }`}
        >
            <div className="container flex h-16 items-center justify-between gap-6">
                <Logo />

                <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                    {NAV.map(renderLink)}
                </nav>

                <div className="flex items-center gap-2">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-3">
                            <NotificationsDropdown />
                            <ProfileDropdown user={user} />
                        </div>
                    ) : (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Link to="/login" className="rounded-lg px-3.5 py-2 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary">
                                Sign in
                            </Link>
                            <Link to="/register" className="rounded-xl bg-primary-light px-4 py-2 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-primary-dark">
                                Get started
                            </Link>
                        </div>
                    )}
                    <button
                        type="button"
                        className="grid h-10 w-10 place-items-center rounded-lg text-text-secondary hover:bg-white/5 hover:text-text-primary md:hidden"
                        onClick={() => setOpen(o => !o)}
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        aria-expanded={open}
                    >
                        {open ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.nav
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden border-t border-border md:hidden"
                        aria-label="Mobile"
                    >
                        <div className="container flex flex-col gap-1 py-3">
                            {NAV.map(renderLink)}
                            {!isAuthenticated && (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    <Link to="/login" className="rounded-xl border border-border-strong py-2.5 text-center text-sm font-semibold">Sign in</Link>
                                    <Link to="/register" className="rounded-xl bg-primary-light py-2.5 text-center text-sm font-semibold text-white">Get started</Link>
                                </div>
                            )}
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Header;
