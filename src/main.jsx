import React from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './hooks/useLanguage.jsx';
createRoot(document.getElementById('root')).render(<LanguageProvider><App /></LanguageProvider>);
