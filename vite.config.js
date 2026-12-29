import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        shop: resolve(__dirname, 'shop.html'),
        product: resolve(__dirname, 'product.html'),
        subscribe: resolve(__dirname, 'subscribe.html'),
        ingredients: resolve(__dirname, 'ingredients.html'),
        faq: resolve(__dirname, 'faq.html'),
        locations: resolve(__dirname, 'locations.html'),
        contact: resolve(__dirname, 'contact.html'),
        account: resolve(__dirname, 'account.html'),
      },
    },
  },
  server: {
    port: 5173,
  },
});
