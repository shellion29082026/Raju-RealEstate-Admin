import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Splash, ToastHost } from '@rh/ui';
import { App } from './App';
import { StoreProvider } from './store';
import './admin.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Splash tagline="Admin panel">
        <StoreProvider>
          <ToastHost>
            <HashRouter>
              <App />
            </HashRouter>
          </ToastHost>
        </StoreProvider>
      </Splash>
    </MotionConfig>
  </StrictMode>,
);
