import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contactMessageSchema } from '../lib/validation';
import { checkRateLimit, createMessage } from '../services/repository';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [gdprConsent, setGdprConsent] = useState(false);
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const parsed = contactMessageSchema.safeParse({
      name,
      email,
      phone,
      subject,
      message,
      gdprConsent,
      website,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    if (!checkRateLimit('contact', 15000)) {
      setSubmitError('Aguarde alguns segundos antes de enviar nova mensagem.');
      return;
    }

    setSubmitting(true);
    try {
      await createMessage(parsed.data);
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      setGdprConsent(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Ocorreu um erro ao enviar a mensagem.');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
        <h3 className="font-display text-xl font-semibold text-brand-black">
          Mensagem registada com sucesso
        </h3>
        <p className="text-sm text-brand-grey-muted">
          Obrigado pelo contacto. A equipa ALMEIDA PLADUR responderá com a maior brevidade.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-2 inline-flex rounded-full border border-brand-black px-5 py-2 text-xs font-semibold text-brand-black hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue transition-colors"
        >
          Enviar nova mensagem
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Honeypot anti-spam */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cf-name" className="block text-xs font-semibold text-brand-black mb-1.5">
            Nome *
          </label>
          <input
            id="cf-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="O seu nome"
            className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="cf-email" className="block text-xs font-semibold text-brand-black mb-1.5">
            Email *
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.pt"
            className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cf-phone" className="block text-xs font-semibold text-brand-black mb-1.5">
            Telefone / WhatsApp (opcional)
          </label>
          <input
            id="cf-phone"
            name="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+351 ..."
            className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="cf-subject" className="block text-xs font-semibold text-brand-black mb-1.5">
            Assunto *
          </label>
          <input
            id="cf-subject"
            name="subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ex.: Esclarecimento técnico ou visita"
            className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
          />
          {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className="block text-xs font-semibold text-brand-black mb-1.5">
          Mensagem *
        </label>
        <textarea
          id="cf-message"
          name="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Descreva a sua questão ou projeto..."
          className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
      </div>

      <label className="flex items-start gap-2.5 text-xs text-brand-grey-muted cursor-pointer">
        <input
          type="checkbox"
          checked={gdprConsent}
          onChange={(e) => setGdprConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-brand-grey-light accent-brand-blue"
        />
        <span>
          Concordo com o tratamento dos meus dados exclusivamente para resposta a este contacto, nos
          termos da{' '}
          <Link to="/politica-de-privacidade" className="font-semibold text-brand-blue underline">
            Política de Privacidade
          </Link>
          .
        </span>
      </label>
      {errors.gdprConsent && <p className="text-xs text-red-600">{errors.gdprConsent}</p>}
      {submitError && <p className="text-xs text-red-600">{submitError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-brand-blue-hover disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? 'A enviar...' : 'Enviar Mensagem'}</span>
      </button>
    </form>
  );
}
