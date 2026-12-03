import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        patient: resolve(import.meta.dirname, 'patient.html'),
        medical: resolve(import.meta.dirname, 'medical.html'),
        auth: resolve(import.meta.dirname, 'auth.html'),
        hospital: resolve(import.meta.dirname, 'hospital.html'),
        clinic: resolve(import.meta.dirname, 'clinic.html'),
        doctor: resolve(import.meta.dirname, 'doctor.html'),
        bloodbank: resolve(import.meta.dirname, 'bloodbank.html'),
        payment: resolve(import.meta.dirname, 'payment.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
});

