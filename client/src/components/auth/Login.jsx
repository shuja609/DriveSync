import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TextField, Checkbox, FormControlLabel, Alert } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../common/AuthLayout';
import GoogleAuthButton from './GoogleAuthButton';
import Button from '../common/Button';
import deviceService from '../../services/deviceService';

const GOOGLE_ENABLED = Boolean(import.meta.env.REACT_APP_GOOGLE_CLIENT_ID);

const Login = () => {
    const { login, error } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false,
        rememberDevice: false
    });
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState(null); // Added to handle form-level error messages

    useEffect(() => {
        const rememberedDevice = deviceService.getRememberedDevice();
        if (rememberedDevice) {
            setFormData(prev => ({
                ...prev,
                rememberDevice: true
            }));
        }
    }, []);

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(
                formData.email,
                formData.password,
                formData.rememberMe,
                formData.rememberDevice
            );
        } catch (error) {
            console.error('Login failed:', error);
            setFormError('Login failed. Please check your credentials and try again.'); // Set form-level error message
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout 
            title="Welcome back"
            subtitle="Sign in to manage your saved cars, bookings and orders."
        >
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mt-8 space-y-6"
            >
                {error && (
                    <Alert severity="error" className="mb-4">
                        {error}
                    </Alert>
                )}
                {formError && (
                    <Alert severity="error" className="mb-4">
                        {formError}
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <TextField
                        fullWidth
                        label="Email Address"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        variant="outlined"
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        variant="outlined"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-x-4">
                        <FormControlLabel
                            control={
                                <Checkbox
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                />
                            }
                            label="Remember me"
                            className="text-text-secondary"
                        />

                        <FormControlLabel
                            control={
                                <Checkbox
                                    name="rememberDevice"
                                    checked={formData.rememberDevice}
                                    onChange={handleChange}
                                />
                            }
                            label="Remember device"
                            className="text-text-secondary"
                        />

                        <Link
                            to="/forgot-password"
                            className="text-sm text-primary-light hover:text-primary"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        fullWidth
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign in'}
                    </Button>
                </form>

                {GOOGLE_ENABLED && (
                    <>
                        <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-text-secondary">
                            <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
                        </div>
                        <GoogleAuthButton />
                    </>
                )}

                <p className="text-center text-sm text-text-secondary">
                    Don't have an account?{' '}
                    <Link
                        to="/register"
                        className="font-medium text-primary-light hover:text-primary"
                    >
                        Sign up
                    </Link>
                </p>
            </motion.div>
        </AuthLayout>
    );
};

export default Login;