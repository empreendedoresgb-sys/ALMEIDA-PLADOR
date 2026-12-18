import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
);
const ProcessPage = lazy(() => import('./pages/ProcessPage').then((m) => ({ default: m.ProcessPage })));
const QualityPage = lazy(() => import('./pages/QualityPage').then((m) => ({ default: m.QualityPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const QuotePage = lazy(() => import('./pages/QuotePage').then((m) => ({ default: m.QuotePage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const CookiesPage = lazy(() => import('./pages/CookiesPage').then((m) => ({ default: m.CookiesPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-brand-ivory pt-24">
      <div className="flex flex-col items-center gap-3">
        <span className="h-7 w-7 rounded-full border-2 border-brand-grey-light border-t-brand-blue animate-spin" />
        <span className="text-xs font-medium text-brand-grey-muted">A carregar...</span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <SiteContentProvider>
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/sobre" element={<AboutPage />} />
                <Route path="/servicos" element={<ServicesPage />} />
                <Route path="/projetos" element={<ProjectsPage />} />
                <Route path="/projetos/:slug" element={<ProjectDetailPage />} />
                <Route path="/processo" element={<ProcessPage />} />
                <Route path="/qualidade-e-seguranca" element={<QualityPage />} />
                <Route path="/contactos" element={<ContactPage />} />
                <Route path="/orcamento" element={<QuotePage />} />
                <Route path="/politica-de-privacidade" element={<PrivacyPage />} />
                <Route path="/politica-de-cookies" element={<CookiesPage />} />
                <Route path="/termos-e-condicoes" element={<TermsPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </SiteContentProvider>
    </ThemeProvider>
  );
}

export default App;
