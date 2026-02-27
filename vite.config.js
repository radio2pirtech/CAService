import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) {
                        return;
                    }

                    const modulePath = id.split('node_modules/')[1];
                    const parts = modulePath.split('/');
                    const pkg = parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];

                    if (pkg === 'react' || pkg === 'react-dom' || pkg === 'scheduler') return 'vendor_react';
                    if (pkg === 'react-router' || pkg === 'react-router-dom' || pkg === 'history') return 'vendor_router';
                    if (pkg === '@reduxjs/toolkit' || pkg === 'react-redux' || pkg === 'redux') return 'vendor_redux';
                    if (pkg === 'axios') return 'vendor_http';
                    if (pkg === 'react-datepicker' || pkg === 'date-fns') return 'vendor_date';
                    if (pkg === 'react-quill-new' || pkg === 'quill') return 'vendor_quill';
                },
            },
        },
    },
});
