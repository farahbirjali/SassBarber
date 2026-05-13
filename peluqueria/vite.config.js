import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [
        react(),
        // Laravel Vite plugin — uncomment when running inside Laravel
        // laravel({ input: ['resources/css/app.css', 'resources/js/app.jsx'], refresh: true }),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './resources/js'),
        },
    },
    root: '.',
    build: {
        outDir: 'public/build',
        manifest: true,
        rollupOptions: {
            input: {
                app: 'resources/js/app.jsx',
                css: 'resources/css/app.css',
            },
        },
    },
    server: {
        port: 5173,
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
