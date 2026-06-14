import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import store from './store';
import { setTheme } from './store/slices/themeSlice';
import { fetchCurrentUser, oauthSuccess } from './store/slices/authSlice';
import { closeLoginModal, closeSignupModal } from './store/slices/uiSlice';
import { toast } from 'react-hot-toast';
import { tools } from './data/tools';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { LoginModal, SignupModal } from './components/auth/AuthModals';

// ─── Lazy Pages ────────────────────────────────────────────────────────────────
const Home = lazy(() => import('./pages/Home'));
const ToolsPage = lazy(() => import('./pages/ToolsPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const GoogleSimulate = lazy(() => import('./pages/auth/GoogleSimulate'));
const GitHubSimulate = lazy(() => import('./pages/auth/GitHubSimulate'));

// PDF Tools
const MergePDF = lazy(() => import('./pages/tools/pdf/MergePDF'));
const SplitPDFPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.SplitPDF })));
const CompressPDFPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.CompressPDF })));
const ProtectPDFPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.ProtectPDF })));
const PDFToTextPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.PDFToText })));

// Image Tools
const CompressImage = lazy(() => import('./pages/tools/image/CompressImage'));
const ResizeImagePage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.ResizeImage })));

// Utility Tools
const QRGenerator = lazy(() => import('./pages/tools/utility/QRGenerator'));
const PasswordGenerator = lazy(() => import('./pages/tools/utility/PasswordGenerator'));
const WordCounterPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.WordCounter })));
const Base64Page = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.Base64Tool })));
const JSONPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.JSONFormatter })));

// Calculators
const SimpleCalculator = lazy(() => import('./pages/tools/calculator/SimpleCalculator'));
const EMICalculator = lazy(() => import('./pages/tools/calculator/EMICalculator'));
const BMIPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.BMICalculator })));
const GSTPage = lazy(() => import('./pages/tools/GenericTool').then(m => ({ default: m.GSTCalculator })));
const GenericTool = lazy(() => import('./pages/tools/GenericTool'));

const queryClient = new QueryClient();

const staticPaths = [
  '/tools/pdf/merge',
  '/tools/pdf/split',
  '/tools/pdf/compress',
  '/tools/pdf/protect',
  '/tools/pdf/pdf-to-text',
  '/tools/image/compress',
  '/tools/image/resize',
  '/tools/utility/qr-generator',
  '/tools/utility/password',
  '/tools/utility/word-counter',
  '/tools/utility/base64',
  '/tools/utility/json',
  '/tools/calculator/simple',
  '/tools/calculator/emi',
  '/tools/calculator/bmi',
  '/tools/calculator/gst'
];

// ─── Loading Spinner ──────────────────────────────────────────────────────────
const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: '#2563EB', borderRadius: '50%' }}
    />
  </div>
);

// ─── Page Transition Wrapper ───────────────────────────────────────────────────
const PageTransition = ({ children }) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// ─── 404 Page ─────────────────────────────────────────────────────────────────
const NotFound = () => (
  <div style={{ textAlign: 'center', padding: '120px 20px', paddingTop: '148px' }}>
    <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
      <div style={{ fontSize: '96px', marginBottom: '20px' }}>🔍</div>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(28px, 4vw, 44px)', color: 'var(--text-primary)', margin: '0 0 14px', letterSpacing: '-0.02em' }}>
        Page Not Found
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '32px', maxWidth: '380px', margin: '0 auto 32px' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href="/" className="btn-primary" style={{ padding: '13px 28px', fontSize: '15px', display: 'inline-flex' }}>← Back to Home</a>
        <a href="/tools" className="btn-secondary" style={{ padding: '13px 28px', fontSize: '15px', display: 'inline-flex' }}>Browse Tools</a>
      </div>
    </motion.div>
  </div>
);

// ─── Scroll To Top ───────────────────────────────────────────────────────────
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    // Multi-stage scroll to top to battle Suspense and Framer Motion height changes
    const t1 = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, 100);

    const t2 = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, 300);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);
  return null;
};

// ─── App Inner (needs BrowserRouter context) ───────────────────────────────────
const AppInner = () => {
  const dispatch = useDispatch();
  const { mode } = useSelector(s => s.theme);
  const location = useLocation();
  const isAuthSimulate = location.pathname.startsWith('/auth/');

  useEffect(() => {
    // Initialize theme
    const savedTheme = localStorage.getItem('toolnova-theme');
    if (savedTheme) {
      dispatch(setTheme(savedTheme));
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      dispatch(setTheme('dark'));
      document.documentElement.classList.add('dark');
    }
    // Try to restore auth session
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    const handleOAuthMessage = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'OAUTH_SUCCESS') {
        const { token, user } = e.data;
        dispatch(oauthSuccess({ token, user }));
        toast.success(`Welcome back, ${user.name}! 🚀`);
        dispatch(closeLoginModal());
        dispatch(closeSignupModal());
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [dispatch]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      {!isAuthSimulate && <Navbar />}

      <main style={{ flex: 1 }}>
        <Suspense fallback={<PageLoader />}>
          <PageTransition>
            <Routes>
              {/* Core Pages */}
              <Route path="/" element={<Home />} />
              <Route path="/tools" element={<ToolsPage />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* PDF Tools */}
              <Route path="/tools/pdf/merge" element={<MergePDF />} />
              <Route path="/tools/pdf/split" element={<SplitPDFPage />} />
              <Route path="/tools/pdf/compress" element={<CompressPDFPage />} />
              <Route path="/tools/pdf/protect" element={<ProtectPDFPage />} />
              <Route path="/tools/pdf/pdf-to-text" element={<PDFToTextPage />} />

              {/* Image Tools */}
              <Route path="/tools/image/compress" element={<CompressImage />} />
              <Route path="/tools/image/resize" element={<ResizeImagePage />} />

              {/* Utility Tools */}
              <Route path="/tools/utility/qr-generator" element={<QRGenerator />} />
              <Route path="/tools/utility/password" element={<PasswordGenerator />} />
              <Route path="/tools/utility/word-counter" element={<WordCounterPage />} />
              <Route path="/tools/utility/base64" element={<Base64Page />} />
              <Route path="/tools/utility/json" element={<JSONPage />} />

              {/* Calculators */}
              <Route path="/tools/calculator/simple" element={<SimpleCalculator />} />
              <Route path="/tools/calculator/emi" element={<EMICalculator />} />
              <Route path="/tools/calculator/bmi" element={<BMIPage />} />
              <Route path="/tools/calculator/gst" element={<GSTPage />} />

              {/* Dynamic routes for remaining tools */}
              {tools.filter(t => !staticPaths.includes(t.path)).map(tool => (
                <Route key={tool.id} path={tool.path} element={<GenericTool toolId={tool.id} />} />
              ))}

              {/* OAuth Simulation */}
              <Route path="/auth/google/simulate" element={<GoogleSimulate />} />
              <Route path="/auth/github/simulate" element={<GitHubSimulate />} />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </Suspense>
      </main>

      {!isAuthSimulate && <Footer />}
      <LoginModal />
      <SignupModal />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--card-bg)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 500,
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            fontFamily: "'Inter', sans-serif",
          },
          success: { iconTheme: { primary: '#10B981', secondary: 'white' } },
          error: { iconTheme: { primary: '#EF4444', secondary: 'white' } },
        }}
      />
    </div>
  );
};

// ─── App Root ─────────────────────────────────────────────────────────────────
const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </QueryClientProvider>
  </Provider>
);

export default App;
