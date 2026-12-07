import React from 'react';
import { motion } from 'framer-motion';

const variants = {
    primary: 'bg-primary-light text-white shadow-glow hover:bg-primary-dark',
    secondary: 'bg-background-light text-text-primary border border-border-strong hover:border-secondary-dark hover:bg-[#1C2130]',
    outline: 'border border-primary-light/60 text-[#AFC0FF] hover:bg-primary-light/10 hover:border-primary-light',
    ghost: 'text-text-secondary hover:text-text-primary hover:bg-white/5'
};

const sizes = {
    sm: 'h-9 px-3.5 text-sm',
    md: 'h-11 px-5 text-sm',
    lg: 'h-12 px-6 text-base'
};

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    onClick,
    disabled = false,
    className = '',
    ...props
}) => (
    <motion.button
        whileTap={disabled ? undefined : { scale: 0.98 }}
        className={[
            'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-200',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-light',
            variants[variant] || variants.primary,
            sizes[size] || sizes.md,
            fullWidth ? 'w-full' : '',
            disabled ? 'cursor-not-allowed opacity-50' : '',
            className
        ].join(' ')}
        onClick={onClick}
        disabled={disabled}
        {...props}
    >
        {children}
    </motion.button>
);

export default Button;
