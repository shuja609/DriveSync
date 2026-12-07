import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiMessageSquare, FiPhone } from 'react-icons/fi';
import UserFeedbackForm from '../feedback/UserFeedbackForm';
import Logo from '../common/Logo';

// Only links to routes that exist in App.jsx
const COLUMNS = [
    {
        title: 'Explore',
        links: [
            { to: '/showroom', label: 'Showroom' },
            { to: '/#features', label: 'Why DriveSync' },
            { to: '/#stories', label: 'Customer stories' }
        ]
    },
    {
        title: 'Account',
        links: [
            { to: '/login', label: 'Sign in' },
            { to: '/register', label: 'Create account' },
            { to: '/orders', label: 'My orders' },
            { to: '/profile/saved', label: 'Saved cars' }
        ]
    }
];

const linkClass = 'text-sm text-text-secondary transition-colors hover:text-text-primary';

const Footer = () => {
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

    return (
        <footer className="border-t border-border bg-background-dark">
            <div className="container py-14">
                <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    <div className="space-y-4">
                        <Logo />
                        <p className="max-w-xs text-sm leading-relaxed text-text-secondary">
                            Hand-picked vehicles, transparent pricing and a team that answers.
                        </p>
                    </div>

                    {COLUMNS.map(col => (
                        <nav key={col.title} aria-label={col.title}>
                            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">{col.title}</h3>
                            <ul className="space-y-2.5">
                                {col.links.map(l => (
                                    <li key={l.to}><Link to={l.to} className={linkClass}>{l.label}</Link></li>
                                ))}
                            </ul>
                        </nav>
                    ))}

                    <div>
                        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">Visit us</h3>
                        <ul className="space-y-2.5 text-sm text-text-secondary">
                            <li className="flex items-start gap-2"><FiMapPin className="mt-0.5 h-4 w-4 shrink-0" />123 Auto Drive, Los Angeles, CA</li>
                            <li className="flex items-center gap-2"><FiPhone className="h-4 w-4 shrink-0" /><a href="tel:+15551234567" className={linkClass}>(555) 123-4567</a></li>
                            <li className="flex items-center gap-2"><FiMail className="h-4 w-4 shrink-0" /><a href="mailto:info@drivesync.com" className={linkClass}>info@drivesync.com</a></li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
                    <p className="text-xs text-text-secondary">© {new Date().getFullYear()} DriveSync. All rights reserved.</p>
                    <button
                        type="button"
                        onClick={() => setIsFeedbackOpen(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                    >
                        <FiMessageSquare className="h-4 w-4" />
                        Send feedback
                    </button>
                </div>
            </div>

            <UserFeedbackForm isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
        </footer>
    );
};

export default Footer;
