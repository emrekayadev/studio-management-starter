// React uygulamasını başlatır ve ortak stil dosyalarını yükler.
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AuthProvider from './auth.jsx';
// Başlıklar için Bodoni Moda, metinler için Albert Sans; internet olmasa da çalışsın diye projeyle birlikte gelir.
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/albert-sans';
import './styles.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><AuthProvider><App /></AuthProvider></React.StrictMode>);
