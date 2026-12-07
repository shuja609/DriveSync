import React from 'react';
import { Link } from 'react-router-dom';

// Brand mark: a stylised "road into the horizon" glyph plus wordmark.
const Logo = ({ to = '/', className = '', compact = false }) => (
    <Link to={to} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="DriveSync home">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary-light to-primary-dark shadow-glow transition-transform duration-300 group-hover:-rotate-6">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21 11 3" />
                <path d="M15 21 13 3" />
                <path d="M12 17v1M12 12v1M12 7v1" strokeWidth="1.8" />
            </svg>
        </span>
        {!compact && (
            <span className="text-lg font-bold tracking-tight text-text-primary">
                Drive<span className="text-primary-light">Sync</span>
            </span>
        )}
    </Link>
);

export default Logo;
