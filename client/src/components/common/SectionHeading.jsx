import React from 'react';
import { motion } from 'framer-motion';

// Consistent section header: small eyebrow label, title, optional lead text.
const SectionHeading = ({ eyebrow, title, subtitle, align = 'center', className = '' }) => {
    const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className={`flex max-w-2xl flex-col gap-4 ${alignment} ${className}`}
        >
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">{title}</h2>
            {subtitle && <p className="text-base leading-relaxed text-text-secondary sm:text-lg">{subtitle}</p>}
        </motion.div>
    );
};

export default SectionHeading;
