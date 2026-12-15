import React from 'react';
import ReactDOM from 'react-dom/client';
import StudioApp from '@/studio/StudioApp';
import WebsiteApp from '@/site/WebsiteApp';
import PrototypeApp from '@/prototype/PrototypeApp';
import '@/styles/tokens.css';
import '@/styles/chrome-tokens.css';
import '@/styles/base.css';
import '@/styles/chrome.css';
import '@/styles/website.css';
import '@/styles/prototype.css';

const params = new URLSearchParams(window.location.search);
const showSlides =
  params.get('slides') === '1' ||
  params.has('present') ||
  params.has('presenter') ||
  window.location.pathname === '/present';
const showWebsite = params.get('site') === '1' || params.get('prototype') === '0';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {showSlides ? <StudioApp /> : showWebsite ? <WebsiteApp /> : <PrototypeApp />}
  </React.StrictMode>
);
