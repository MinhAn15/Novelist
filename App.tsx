import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import PublicHome from './pages/PublicHome';
import NovelDetail from './pages/NovelDetail';
import PublicReader from './pages/PublicReader';
import AdminDashboard from './pages/admin/AdminDashboard';
import NovelManager from './pages/admin/NovelManager';
import Editor from './pages/admin/Editor';

/**
 * Note: Although Next.js 14 was requested in the prompt persona, 
 * this output uses a standard React SPA structure (Vite/Webpack style)
 * to comply with the single XML block output and immediate browser preview requirements.
 * The logic (services, components, Gemini integration) is directly transferable to Next.js App Router.
 */

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicHome />} />
          <Route path="/novel/:id" element={<NovelDetail />} />
          <Route path="/read/:chapterId" element={<PublicReader />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/novel/:id" element={<NovelManager />} />
          <Route path="/admin/editor/:chapterId" element={<Editor />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;