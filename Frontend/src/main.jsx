import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n/index.js';
import './index.css';
import { ThemeProvider } from './context/ThemeContext.jsx';
import App from './App.jsx';

const googleFontsLink = document.getElementById('google-fonts-css');
if (googleFontsLink) {
  googleFontsLink.media = 'all';
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
);
