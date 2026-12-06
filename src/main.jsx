import React from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './hooks/useLanguage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
createRoot(document.getElementById('root')).render(<ErrorBoundary><LanguageProvider><App /></LanguageProvider></ErrorBoundary>);
