import path from "path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    proxy: {
      // Новое правило для API МГТУ
      '/lks-api': {
        target: 'https://lks.bmstu.ru', // Куда перенаправляем
        changeOrigin: true,             // Обязательно! Меняет Origin на целевой
        secure: false,                  // Полезно, если есть проблемы с SSL-сертификатом
        rewrite: (path) => path.replace(/^\/lks-api/, ''), // Убираем префикс
      },
      // Ваши старые правила (если они нужны для других частей)
      '/foo': 'http://localhost:4567',
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})