import './style/index.css';
import { Toast } from '@statens-pensjonskasse/designsystem-intern';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router';
import { APPLIKASJON_ID } from '#shared/applikasjon';
import Layout from './components/Layout';
import Oensker from './components/oensker/Oensker';
import SideIkkeFunnet from './components/SideIkkeFunnet';
import { store } from './store/configureStore';

const ToastContainer = Toast.container;

const container = document.getElementById('app');

if (!container) {
  throw new Error('Fant ikke elementet med id="app" i index.html, så appen kan ikke starte.');
}

const root = createRoot(container);
root.render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Oensker />} />
            <Route path="*" element={<SideIkkeFunnet />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <ToastContainer containerId={APPLIKASJON_ID} />
    </Provider>
  </StrictMode>,
);
