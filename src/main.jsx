import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppProvider, useApp } from './store/AppContext';
import { syncLlmConfigToServer } from './services/llmConfig';
import './index.css';

syncLlmConfigToServer();

function DarkModeInit({ children }) {
  const { darkMode } = useApp();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);
  return children;
}

function Bootstrap() {
  useEffect(() => {
    syncLlmConfigToServer();
  }, []);
  return (
    <AppProvider>
      <DarkModeInit>
        <App />
      </DarkModeInit>
    </AppProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Bootstrap />
    </BrowserRouter>
  </React.StrictMode>
);
