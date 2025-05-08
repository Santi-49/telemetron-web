import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'), // Alias @ to the src folder
      'components': path.resolve(__dirname, './src/components'), 
      'pages': path.resolve(__dirname, './src/pages'), 
      '~': path.resolve(__dirname, './'), // Alias ~ to the root folder
    },
  },
  server: {
    allowedHosts: ['www.romagosa.uk'],
  },
  // Add build optimization options
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console logs in production
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor code from application code
          vendor: ['react', 'react-dom', 'react-router-dom'],
          // Remove separate chart chunk to avoid CommonJS issues
        },
      },
    },
    // Add CommonJS handling
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true, // Handle mixed ES and CommonJS modules
    },
  },
  // Optimize deps to ensure proper handling of problematic libraries
  optimizeDeps: {
    include: ['@canvasjs/react-charts']
  }
})
