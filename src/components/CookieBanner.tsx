import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';

const COOKIE_KEY = 'ap_cookie_consent_v1';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (choice: 'essential' | 'all') => {
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify({ choice, date: new Date().toISOString() }));
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Aviso de cookies e privacidade"
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-40 rounded-2xl border border-brand-grey-light bg-white/95 dark:bg-[#151a22]/95 p-4 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <Cookie className="h-5 w-5 shrink-0 text-brand-blue mt-0.5" />
        <div className="space-y-2.5">
          <p className="text-xs leading-relaxed text-brand-black">
            Utilizamos apenas cookies estritamente necessários ao funcionamento do website e, com o seu
            consentimento, cookies de análise. Consulte a nossa{' '}
            <Link to="/politica-de-cookies" className="font-semibold text-brand-blue underline">
              Política de Cookies
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => choose('essential')}
              className="rounded-full border border-brand-grey-light px-3.5 py-1.5 text-xs font-medium text-brand-black hover:bg-brand-ivory"
            >
              Apenas essenciais
            </button>
            <button
              type="button"
              onClick={() => choose('all')}
              className="rounded-full bg-brand-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
            >
              Aceitar todos
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
