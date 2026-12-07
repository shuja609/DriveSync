import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// REACT_APP_* is kept as an env prefix so existing .env files keep working
// after the move from Create React App.
export default defineConfig({
    plugins: [react()],
    envPrefix: ['VITE_', 'REACT_APP_'],
    server: { port: 3000 },
    preview: { port: 3000 },
    build: {
        outDir: 'build',
        chunkSizeWarningLimit: 1500,
        rollupOptions: {
            output: {
                manualChunks: {
                    react: ['react', 'react-dom', 'react-router-dom'],
                    mui: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
                    charts: ['chart.js', 'react-chartjs-2'],
                    motion: ['framer-motion']
                }
            }
        }
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './src/setupTests.js'
    }
});
