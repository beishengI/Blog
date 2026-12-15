import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { ConfigProvider } from './context/ConfigContext';
import { PostsProvider } from './context/PostsContext';
import { primeVolumeStudy } from './showcase/volume-meta';
import { isHomeRoute, primeHomeAssets } from './utils/home-preload';
import './styles/globals.css';
import './styles/design/tokens.css';
import './styles/design/report.css';
import './styles/design/editorial.css';
import './styles/design/interactive.css';
import './styles/design/a11y.css';

// 只有首页需要主视觉资产：避开文章 / 知识库路由白下体切片与海报
primeHomeAssets();
if (isHomeRoute()) primeVolumeStudy();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider>
      <PostsProvider>
        {/* basename 跟随 Vite base:本地/普通构建为 /,GitHub Pages 构建为 /Blog/ */}
        <BrowserRouter
          basename={import.meta.env.BASE_URL}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </BrowserRouter>
      </PostsProvider>
    </ConfigProvider>
  </React.StrictMode>
);
