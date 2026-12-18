import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CookieBanner } from './CookieBanner';
import { WhatsAppFloat } from './WhatsAppFloat';
import { EditModeBar } from './Editable';
import { captureAttributionFromUrl } from '../lib/attribution';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash, search } = useLocation();

  useEffect(() => {
    captureAttributionFromUrl();
  }, [pathname, search]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-ivory text-brand-black dark:text-[#f3f4f6] transition-colors duration-200">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieBanner />
      <WhatsAppFloat />
      <EditModeBar />
    </div>
  );
}
