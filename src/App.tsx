import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { useLocationTransition } from './hooks/useLocationTransition';
import { pageLoaders } from './utils/route-preload';

const ArticleList = lazy(pageLoaders.articleList);
const ArticleDetailPage = lazy(pageLoaders.articleDetail);
const About = lazy(pageLoaders.about);
const TagArchive = lazy(pageLoaders.tagArchive);
const ArchivePage = lazy(pageLoaders.archive);
const Wiki = lazy(pageLoaders.wiki);
const WikiDetail = lazy(pageLoaders.wikiDetail);
const AdminPage = lazy(pageLoaders.admin);
const EditorPage = lazy(pageLoaders.editor);
const NotFoundPage = lazy(pageLoaders.notFound);
const ResumePage = lazy(pageLoaders.resume);
const WorkPage = lazy(pageLoaders.work);
const WorkDetailPage = lazy(pageLoaders.workDetail);

function PageFallback() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <div className="page-loading__plate">
        <div className="page-loading__window" aria-hidden="true">
          <span className="page-loading__label">…</span>
          <i className="page-loading__scan" />
          <i className="page-loading__corner" />
        </div>
        <div className="page-loading__copy">
          <span className="page-loading__en">RETRIEVING PLATE / 正在调阅</span>
          <span className="page-loading__line" aria-hidden="true"><i /></span>
          <span className="page-loading__hint">灯箱已亮，切片马上送到。</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const displayLocation = useLocationTransition();

  return (
    <Layout>
      <Suspense fallback={<PageFallback />}>
        <Routes location={displayLocation}>
          <Route path="/" element={<Home />} />
          <Route path="/posts" element={<ArticleList />} />
          <Route path="/posts/:id" element={<ArticleDetailPage />} />
          <Route path="/tags" element={<TagArchive />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/tags/:tag" element={<ArticleList />} />
          <Route path="/wiki" element={<Wiki />} />
          <Route path="/wiki/:slug" element={<WikiDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<WorkDetailPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/new" element={<EditorPage />} />
          <Route path="/admin/edit/:id" element={<EditorPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
