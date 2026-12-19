// React uygulamasını başlatır ve ortak stil dosyalarını yükler.
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import PanelLock from './components/PanelLock.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><PanelLock><App /></PanelLock></React.StrictMode>);
