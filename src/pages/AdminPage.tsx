import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Camera,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  FolderKanban,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquareQuote,
  MousePointerClick,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { CrmFunnelPanel } from '../components/CrmFunnelPanel';
import { EN_STANDARDS, QUOTE_STATUSES, type QuoteStatus } from '../data/site';
import { PROJECT_CATEGORIES, type ProjectCategory, type ProjectItem } from '../data/projects';
import { useSiteContent } from '../context/SiteContentContext';
import { processUploadedImage } from '../lib/imageUpload';
import {
  addAuthorizedAdmin,
  addCustomProject,
  addTestimonial,
  computeDashboardKpis,
  deleteCustomProject,
  deleteTestimonial,
  findActiveAdminByEmail,
  getAllProjects,
  getAuditLogs,
  getMessages,
  getQuotes,
  getSupabaseClientAsync,
  isSupabaseConfigured,
  markMessageRead,
  PRIMARY_OWNER_EMAIL,
  removeAuthorizedAdmin,
  toggleAuthorizedAdminActive,
  toggleTestimonialApproval,
  updateQuoteStatus,
  type AuditLogEntry,
  type MessageRecord,
  type QuoteRecord,
} from '../services/repository';
import { usePageMeta } from '../lib/usePageMeta';

type AdminModule =
  | 'editor'
  | 'administradores'
  | 'crm'
  | 'dashboard'
  | 'clientes'
  | 'orcamentos'
  | 'projetos'
  | 'galeria'
  | 'servicos'
  | 'testemunhos'
  | 'mensagens'
  | 'documentos'
  | 'configuracoes';

const MODULES: { id: AdminModule; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'editor', label: 'Editor Rápido', icon: Sparkles },
  { id: 'administradores', label: 'Administradores', icon: ShieldCheck },
  { id: 'crm', label: 'CRM & Funil', icon: TrendingUp },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'orcamentos', label: 'Pedidos de Orçamento', icon: ClipboardList },
  { id: 'projetos', label: 'Projetos', icon: FolderKanban },
  { id: 'galeria', label: 'Galeria', icon: Images },
  { id: 'servicos', label: 'Serviços', icon: Briefcase },
  { id: 'testemunhos', label: 'Testemunhos', icon: MessageSquareQuote },
  { id: 'mensagens', label: 'Mensagens', icon: Mail },
  { id: 'documentos', label: 'Documentos', icon: FileText },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
];

const DEMO_PASS = 'almeida-demo-2026';

export function AdminPage() {
  usePageMeta(
    'Área Administrativa — ALMEIDA PLADUR',
    'Painel privado de gestão comercial, orçamentos, projetos e editor rápido da ALMEIDA PLADUR.',
  );

  const navigate = useNavigate();
  const {
    content,
    testimonials,
    authorizedAdmins,
    currentAdmin,
    setCurrentAdmin,
    isAdminAuthenticated,
    setEditMode,
    storageLabel,
    lastError,
    clearError,
    updateOverrides,
    resetAll,
    refreshDynamic,
    refreshAdmins,
    exportBackup,
    importBackup,
  } = useSiteContent();

  const supabaseMode = isSupabaseConfigured();
  const [authEmail, setAuthEmail] = useState(PRIMARY_OWNER_EMAIL);
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Add administrator form
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);
  const [adminActionError, setAdminActionError] = useState<string | null>(null);

  const [activeModule, setActiveModule] = useState<AdminModule>('dashboard');
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [selectedQuote, setSelectedQuote] = useState<QuoteRecord | null>(null);
  const [statusNotes, setStatusNotes] = useState('');

  // Quick Editor Info form state
  const [infoForm, setInfoForm] = useState(() => ({
    name: content.brand.name,
    slogan: content.brand.slogan,
    signature: content.brand.signature,
    lema: content.brand.lema,
    promoter: content.brand.promoter,
    location: content.brand.location,
    phonePrimary: content.contacts.phonePrimary,
    phoneSecondary: content.contacts.phoneSecondary,
    email: content.contacts.email,
    instagram: content.contacts.instagram,
    facebook: content.contacts.facebook,
    tiktok: content.contacts.tiktok,
    linkedin: content.contacts.linkedin,
  }));
  const [infoSavedMsg, setInfoSavedMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const logoHInputRef = useRef<HTMLInputElement | null>(null);
  const logoSInputRef = useRef<HTMLInputElement | null>(null);

  // Testimonial add form
  const [tAuthor, setTAuthor] = useState('');
  const [tContext, setTContext] = useState('');
  const [tQuote, setTQuote] = useState('');

  // Project add form
  const [pTitle, setPTitle] = useState('');
  const [pCategory, setPCategory] = useState<ProjectCategory>('Residencial');
  const [pSummary, setPSummary] = useState('');
  const [pCoverDataUrl, setPCoverDataUrl] = useState<string | null>(null);
  const [pSavedMsg, setPSavedMsg] = useState<string | null>(null);
  const pCoverInputRef = useRef<HTMLInputElement | null>(null);

  // Service inline edit
  const [srvEdits, setSrvEdits] = useState<Record<string, { title: string; summary: string }>>({});
  const [srvSavedId, setSrvSavedId] = useState<string | null>(null);

  useEffect(() => {
    setInfoForm({
      name: content.brand.name,
      slogan: content.brand.slogan,
      signature: content.brand.signature,
      lema: content.brand.lema,
      promoter: content.brand.promoter,
      location: content.brand.location,
      phonePrimary: content.contacts.phonePrimary,
      phoneSecondary: content.contacts.phoneSecondary,
      email: content.contacts.email,
      instagram: content.contacts.instagram,
      facebook: content.contacts.facebook,
      tiktok: content.contacts.tiktok,
      linkedin: content.contacts.linkedin,
    });
  }, [content.brand, content.contacts]);

  const loadAll = async () => {
    const [q, m, p] = await Promise.all([getQuotes(), getMessages(), getAllProjects()]);
    await Promise.all([refreshDynamic(), refreshAdmins()]);
    setQuotes(q);
    setMessages(m);
    setProjects(p);
    setAuditLogs(getAuditLogs());
  };

  useEffect(() => {
    if (supabaseMode) {
      void getSupabaseClientAsync().then(async (sb) => {
        if (!sb) return;
        const { data } = await sb.auth.getSession();
        const sessionEmail = data.session?.user?.email;
        if (sessionEmail) {
          const activeAdmin = await findActiveAdminByEmail(sessionEmail);
          if (activeAdmin) {
            setCurrentAdmin(activeAdmin);
            void loadAll();
          } else {
            await sb.auth.signOut();
            setCurrentAdmin(null);
          }
        }
      });
    } else if (isAdminAuthenticated) {
      void loadAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseMode, isAdminAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const authorizedAdmin = await findActiveAdminByEmail(authEmail);
    if (!authorizedAdmin) {
      setAuthError(
        'Acesso negado: este email não está autorizado como administrador. Apenas o proprietário e administradores adicionados têm permissão.',
      );
      return;
    }

    if (supabaseMode) {
      const sb = await getSupabaseClientAsync();
      if (!sb) return;
      const { error } = await sb.auth.signInWithPassword({
        email: authorizedAdmin.email,
        password: authPassword,
      });
      if (error) {
        setAuthError('Credenciais inválidas para o servidor Supabase.');
        return;
      }
      setCurrentAdmin(authorizedAdmin);
      await loadAll();
      return;
    }

    if (authPassword !== DEMO_PASS) {
      setAuthError(`Palavra-passe de demonstração incorreta (utilize "${DEMO_PASS}").`);
      return;
    }
    setCurrentAdmin(authorizedAdmin);
    await loadAll();
  };

  const handleLogout = async () => {
    if (supabaseMode) {
      const sb = await getSupabaseClientAsync();
      await sb?.auth.signOut();
    }
    setCurrentAdmin(null);
    setAuthPassword('');
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminActionMsg(null);
    setAdminActionError(null);
    try {
      const added = await addAuthorizedAdmin({
        name: newAdminName,
        email: newAdminEmail,
        addedBy: currentAdmin?.email || PRIMARY_OWNER_EMAIL,
      });
      setNewAdminName('');
      setNewAdminEmail('');
      setAdminActionMsg(`Administrador autorizado adicionado: ${added.email}`);
      await refreshAdmins();
      setAuditLogs(getAuditLogs());
    } catch (err) {
      setAdminActionError(err instanceof Error ? err.message : 'Erro ao adicionar administrador.');
    }
  };

  const kpis = useMemo(() => computeDashboardKpis(quotes, messages), [quotes, messages]);

  const clients = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; phone: string; count: number; lastDate: string }
    >();
    quotes.forEach((q) => {
      const cur = map.get(q.email);
      if (cur) {
        cur.count += 1;
      } else {
        map.set(q.email, {
          name: q.name,
          email: q.email,
          phone: q.phone,
          count: 1,
          lastDate: q.createdAt,
        });
      }
    });
    return Array.from(map.values());
  }, [quotes]);

  const handleQuoteStatusChange = async (id: string, nextStatus: QuoteStatus) => {
    const updated = await updateQuoteStatus(id, nextStatus, statusNotes || undefined);
    if (updated) {
      setQuotes((prev) => prev.map((q) => (q.id === id ? updated : q)));
      if (selectedQuote?.id === id) setSelectedQuote(updated);
      setAuditLogs(getAuditLogs());
    }
  };

  const handleSaveCompanyInfo = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updateOverrides((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        name: infoForm.name,
        slogan: infoForm.slogan,
        signature: infoForm.signature,
        lema: infoForm.lema,
        promoter: infoForm.promoter,
        location: infoForm.location,
      },
      contacts: {
        ...prev.contacts,
        phonePrimary: infoForm.phonePrimary,
        phoneSecondary: infoForm.phoneSecondary,
        email: infoForm.email,
        instagram: infoForm.instagram,
        facebook: infoForm.facebook,
        tiktok: infoForm.tiktok,
        linkedin: infoForm.linkedin,
      },
    }));
    if (ok) {
      setInfoSavedMsg('Informações atualizadas em todo o website.');
      window.setTimeout(() => setInfoSavedMsg(null), 4000);
    }
  };

  const handleLogoUpload = async (variant: 'horizontal' | 'stacked', file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await processUploadedImage(file, {
        maxWidth: 600,
        allowSvg: true,
        preserveAlpha: true,
      });
      updateOverrides((prev) => ({
        ...prev,
        logos: { ...prev.logos, [variant]: dataUrl },
      }));
    } catch (err) {
      setBackupMsg(err instanceof Error ? err.message : 'Erro ao carregar logótipo.');
    }
  };

  const handleDownloadBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `almeida-pladur-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const res = importBackup(text);
    setBackupMsg(res.ok ? 'Backup restaurado com sucesso.' : res.error);
    if (importInputRef.current) importInputRef.current.value = '';
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tAuthor.trim() || !tQuote.trim()) return;
    await addTestimonial(tAuthor, tContext || 'Cliente ALMEIDA PLADUR', tQuote, true);
    setTAuthor('');
    setTContext('');
    setTQuote('');
    await loadAll();
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pSummary.trim()) return;
    const slug = pTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const cover = pCoverDataUrl || '/media/moradia-01.jpg';
    await addCustomProject({
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      title: pTitle.trim(),
      category: pCategory,
      tags: [pCategory],
      stage: 'Registo de obra',
      locationLabel: content.brand.location,
      summary: pSummary.trim(),
      description: pSummary.trim(),
      servicesUsed: ['Divisórias em Pladur'],
      technicalHighlights: ['Adicionado via painel administrativo'],
      coverImage: cover,
      gallery: [cover],
      featured: false,
    });
    setPTitle('');
    setPSummary('');
    setPCoverDataUrl(null);
    setPSavedMsg('Projeto adicionado ao catálogo.');
    await loadAll();
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="pt-32 pb-24 px-4">
        <div className="mx-auto max-w-md rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-blue-tint text-brand-blue">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold text-brand-black">
                Painel Administrativo
              </h1>
              <p className="text-xs text-brand-grey-muted">
                {supabaseMode ? 'Autenticação Supabase' : 'Modo Demonstração Local (Sandbox)'}
              </p>
            </div>
          </div>

          {!supabaseMode && (
            <div className="rounded-2xl border border-brand-blue/25 bg-brand-blue-tint/60 p-4 text-xs leading-relaxed text-brand-black space-y-2">
              <p>
                <strong>Modo Demonstração Local ativo:</strong> Sem variáveis Supabase configuradas,
                os dados ficam guardados no navegador (`localStorage`).
              </p>
              <button
                type="button"
                onClick={() => setAuthPassword(DEMO_PASS)}
                className="inline-flex rounded-full bg-brand-blue px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-blue-hover"
              >
                Preencher palavra-passe de demonstração
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="adm-email" className="block text-xs font-semibold text-brand-black mb-1.5">
                Email de acesso
              </label>
              <input
                id="adm-email"
                name="email"
                type="email"
                autoComplete="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="adm-pass" className="block text-xs font-semibold text-brand-black mb-1.5">
                Palavra-passe
              </label>
              <input
                id="adm-pass"
                name="password"
                type="password"
                autoComplete="current-password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
                placeholder={supabaseMode ? '••••••••' : `Demo: ${DEMO_PASS}`}
                className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/50 px-4 py-3 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs text-red-600">{authError}</p>}

            <button
              type="submit"
              className="w-full rounded-full bg-[#171717] dark:bg-brand-blue py-3 text-sm font-semibold text-white hover:bg-brand-blue transition-colors"
            >
              Entrar no Painel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-brand-ivory min-h-screen">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        {/* Topbar with 1-Click Site Edit CTA */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] px-6 py-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-blue">
              Acesso Restrito · {supabaseMode ? 'Supabase Ligado' : 'Sandbox Local'} ·{' '}
              Administrador: {currentAdmin?.name} ({currentAdmin?.email})
            </span>
            <h1 className="font-display text-2xl font-semibold text-brand-black">
              Painel Administrativo {content.brand.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditMode(true);
                navigate('/');
              }}
              className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-blue-hover transition-colors"
            >
              <MousePointerClick className="h-4 w-4" />
              <span>Editar no Site (1 Clique)</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-red-500 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Terminar sessão</span>
            </button>
          </div>
        </div>

        {lastError && (
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-xs text-red-700">
            <span>{lastError}</span>
            <button type="button" onClick={clearError} className="font-semibold underline">
              Fechar
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-3 space-y-1">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModule(mod.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active ? 'bg-brand-blue text-white' : 'text-brand-black hover:bg-brand-ivory'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Workspace */}
          <div className="lg:col-span-9 space-y-6">
            {activeModule === 'crm' && <CrmFunnelPanel quotes={quotes} onRefresh={loadAll} />}

            {activeModule === 'administradores' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-brand-black">
                    Gestão de Administradores Autorizados ({authorizedAdmins.length})
                  </h2>
                  <p className="mt-1 text-xs text-brand-grey-muted">
                    Apenas o proprietário principal e os administradores ativos abaixo podem entrar no
                    painel ou efetuar alterações no website.
                  </p>
                </div>

                <form
                  onSubmit={handleAddAdmin}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-brand-ivory/60 p-4 text-xs"
                >
                  <div>
                    <label htmlFor="new-adm-name" className="block font-semibold text-brand-black mb-1">
                      Nome completo
                    </label>
                    <input
                      id="new-adm-name"
                      type="text"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="Ex.: Equipa Técnica"
                      required
                      className="w-full rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-adm-email" className="block font-semibold text-brand-black mb-1">
                      Email autorizado
                    </label>
                    <input
                      id="new-adm-email"
                      type="email"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="nome@almeidapladur.pt"
                      required
                      className="w-full rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-5 py-2 font-semibold text-white hover:bg-brand-blue-hover"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Adicionar Administrador</span>
                    </button>
                    {adminActionMsg && (
                      <span className="font-semibold text-emerald-700">{adminActionMsg}</span>
                    )}
                    {adminActionError && (
                      <span className="font-semibold text-red-600">{adminActionError}</span>
                    )}
                  </div>
                </form>

                <div className="divide-y divide-brand-grey-light text-xs">
                  {authorizedAdmins.map((adm) => (
                    <div
                      key={adm.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm text-brand-black">{adm.name}</strong>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                              adm.role === 'owner'
                                ? 'bg-[#171717] dark:bg-brand-blue text-white'
                                : 'bg-brand-blue-tint text-brand-blue'
                            }`}
                          >
                            {adm.role === 'owner' ? 'Proprietário' : 'Administrador'}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              adm.active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-brand-ivory text-brand-grey-muted'
                            }`}
                          >
                            {adm.active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                        <p className="text-brand-grey-muted">
                          {adm.email}
                          {adm.addedBy ? ` · Adicionado por ${adm.addedBy}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {adm.role === 'owner' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-ivory px-3 py-1.5 text-[11px] font-semibold text-brand-grey-muted">
                            <Lock className="h-3 w-3" />
                            <span>Protegido</span>
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                setAdminActionError(null);
                                try {
                                  await toggleAuthorizedAdminActive(
                                    adm.id,
                                    currentAdmin?.email || PRIMARY_OWNER_EMAIL,
                                  );
                                  await refreshAdmins();
                                  setAuditLogs(getAuditLogs());
                                } catch (err) {
                                  setAdminActionError(
                                    err instanceof Error ? err.message : 'Erro ao atualizar.',
                                  );
                                }
                              }}
                              className="rounded-full border border-brand-grey-light px-3 py-1.5 font-semibold text-brand-black hover:border-brand-blue"
                            >
                              {adm.active ? 'Desativar' : 'Ativar'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                setAdminActionError(null);
                                try {
                                  await removeAuthorizedAdmin(
                                    adm.id,
                                    currentAdmin?.email || PRIMARY_OWNER_EMAIL,
                                  );
                                  await refreshAdmins();
                                  setAuditLogs(getAuditLogs());
                                } catch (err) {
                                  setAdminActionError(
                                    err instanceof Error ? err.message : 'Erro ao remover.',
                                  );
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-semibold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remover</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModule === 'editor' && (
              <div className="space-y-6">
                {/* Logos */}
                <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-brand-black">
                        Logótipo da Marca (Upload por 1 Clique)
                      </h2>
                      <p className="text-xs text-brand-grey-muted">
                        Aceita SVG, PNG transparente, WebP ou JPEG.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditMode(true);
                        navigate('/');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue px-4 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-blue hover:text-white transition-colors"
                    >
                      <MousePointerClick className="h-3.5 w-3.5" />
                      <span>Abrir Editor Visual no Site</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-brand-grey-light bg-brand-ivory/50 p-4 space-y-3">
                      <span className="text-xs font-semibold text-brand-black">
                        Logótipo Horizontal (Cabeçalho)
                      </span>
                      <div className="h-20 flex items-center justify-center rounded-xl bg-white p-3 border border-brand-grey-light">
                        <img
                          src={content.logos.horizontal}
                          alt="Logótipo horizontal"
                          className="max-h-14 w-auto object-contain"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => logoHInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Carregar novo logótipo</span>
                        </button>
                        {content.logos.isHorizontalCustom && (
                          <button
                            type="button"
                            onClick={() =>
                              updateOverrides((p) => ({
                                ...p,
                                logos: { ...p.logos, horizontal: undefined },
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-1.5 text-xs font-medium"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Restaurar original</span>
                          </button>
                        )}
                      </div>
                      <input
                        ref={logoHInputRef}
                        type="file"
                        accept="image/svg+xml,image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleLogoUpload('horizontal', e.target.files?.[0])}
                        className="hidden"
                      />
                    </div>

                    <div className="rounded-2xl border border-brand-grey-light bg-brand-ivory/50 p-4 space-y-3">
                      <span className="text-xs font-semibold text-brand-black">
                        Logótipo Empilhado (Rodapé)
                      </span>
                      <div className="h-20 flex items-center justify-center rounded-xl bg-white p-3 border border-brand-grey-light">
                        <img
                          src={content.logos.stacked}
                          alt="Logótipo empilhado"
                          className="max-h-16 w-auto object-contain"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => logoSInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Carregar novo logótipo</span>
                        </button>
                        {content.logos.isStackedCustom && (
                          <button
                            type="button"
                            onClick={() =>
                              updateOverrides((p) => ({
                                ...p,
                                logos: { ...p.logos, stacked: undefined },
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-1.5 text-xs font-medium"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Restaurar original</span>
                          </button>
                        )}
                      </div>
                      <input
                        ref={logoSInputRef}
                        type="file"
                        accept="image/svg+xml,image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleLogoUpload('stacked', e.target.files?.[0])}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Company & Contact Info */}
                <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-5">
                  <h2 className="font-display text-xl font-semibold text-brand-black">
                    Informações Gerais e Contactos
                  </h2>
                  <form onSubmit={handleSaveCompanyInfo} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    {[
                      { id: 'ed-name', key: 'name', label: 'Nome da marca' },
                      { id: 'ed-slogan', key: 'slogan', label: 'Slogan' },
                      { id: 'ed-sig', key: 'signature', label: 'Assinatura' },
                      { id: 'ed-lema', key: 'lema', label: 'Lema' },
                      { id: 'ed-prom', key: 'promoter', label: 'Promotor' },
                      { id: 'ed-loc', key: 'location', label: 'Localização' },
                      { id: 'ed-tel1', key: 'phonePrimary', label: 'Telefone / WhatsApp principal' },
                      { id: 'ed-tel2', key: 'phoneSecondary', label: 'Telefone secundário' },
                      { id: 'ed-email', key: 'email', label: 'Email oficial' },
                      { id: 'ed-ig', key: 'instagram', label: 'URL Instagram' },
                      { id: 'ed-fb', key: 'facebook', label: 'URL Facebook' },
                      { id: 'ed-tiktok', key: 'tiktok', label: 'URL TikTok' },
                      { id: 'ed-linkedin', key: 'linkedin', label: 'URL LinkedIn' },
                    ].map((field) => (
                      <div key={field.id}>
                        <label htmlFor={field.id} className="block font-semibold text-brand-black mb-1">
                          {field.label}
                        </label>
                        <input
                          id={field.id}
                          type="text"
                          value={infoForm[field.key as keyof typeof infoForm]}
                          onChange={(e) =>
                            setInfoForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="w-full rounded-xl border border-brand-grey-light bg-brand-ivory/40 px-3.5 py-2.5 text-sm focus:border-brand-blue focus:bg-white dark:focus:bg-[#1c2330] focus:outline-none"
                        />
                      </div>
                    ))}
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="submit"
                        className="rounded-full bg-brand-blue px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-blue-hover"
                      >
                        Guardar informações
                      </button>
                      {infoSavedMsg && (
                        <span className="font-semibold text-emerald-700">{infoSavedMsg}</span>
                      )}
                    </div>
                  </form>
                </div>

                {/* Backup & Reset */}
                <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-semibold text-brand-black">
                      Backup & Restauro
                    </h2>
                    <span className="rounded-full bg-brand-ivory px-3 py-1 text-xs font-medium text-brand-grey-muted">
                      Armazenamento local: {storageLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadBackup}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] dark:bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Exportar Backup (.json)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-black px-4 py-2 text-xs font-semibold text-brand-black hover:bg-brand-ivory"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Importar Backup (.json)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetAll();
                        setBackupMsg('Conteúdo restaurado para os valores originais.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-300 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restaurar tudo de origem</span>
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={(e) => void handleImportBackup(e.target.files?.[0])}
                      className="hidden"
                    />
                  </div>
                  {backupMsg && <p className="text-xs font-medium text-brand-blue">{backupMsg}</p>}
                </div>
              </div>
            )}

            {activeModule === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Pedidos recebidos', val: kpis.totalQuotes },
                    { label: 'Pedidos em análise', val: kpis.inAnalysisCount },
                    { label: 'Orçamentos enviados', val: kpis.sentCount },
                    { label: 'Orçamentos aceites', val: kpis.acceptedCount },
                    { label: 'Taxa de conversão', val: `${kpis.conversionRate}%` },
                    { label: 'Obras em execução', val: kpis.activeWorksCount },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-5"
                    >
                      <span className="text-xs text-brand-grey-muted">{card.label}</span>
                      <p className="mt-2 font-display text-3xl font-semibold text-brand-black">
                        {card.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-3">
                  <h2 className="font-display text-lg font-semibold text-brand-black">
                    Registo de Ações Recentes (AuditLog)
                  </h2>
                  {auditLogs.length === 0 ? (
                    <p className="text-xs text-brand-grey-muted">
                      Ainda sem ações registadas nesta sessão.
                    </p>
                  ) : (
                    <ul className="divide-y divide-brand-grey-light text-xs">
                      {auditLogs.slice(0, 8).map((log) => (
                        <li key={log.id} className="py-2.5 flex justify-between gap-4">
                          <span>
                            <strong className="text-brand-blue">{log.action}</strong> · {log.summary}
                          </span>
                          <span className="text-brand-grey shrink-0">
                            {new Date(log.createdAt).toLocaleString('pt-PT')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {activeModule === 'orcamentos' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-5">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Pedidos de Orçamento ({quotes.length})
                </h2>

                {quotes.length === 0 ? (
                  <p className="text-sm text-brand-grey-muted">
                    Ainda não existem pedidos submetidos. Utilize a página /orcamento para registar
                    um pedido.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {quotes.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-brand-grey-light bg-brand-ivory/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-brand-blue-tint px-2.5 py-0.5 text-[11px] font-mono font-semibold text-brand-blue">
                              {q.referenceCode}
                            </span>
                            <strong className="text-sm text-brand-black">{q.name}</strong>
                            <span className="text-xs text-brand-grey-muted">· {q.location}</span>
                          </div>
                          <p className="text-xs text-brand-grey-muted">
                            {q.service} ({q.propertyType}
                            {q.areaM2 ? ` · ${q.areaM2} m²` : ''}) — {q.phone}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <select
                            aria-label={`Estado do pedido ${q.referenceCode}`}
                            value={q.status}
                            onChange={(e) =>
                              void handleQuoteStatusChange(q.id, e.target.value as QuoteStatus)
                            }
                            className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2 text-xs font-semibold text-brand-black"
                          >
                            {QUOTE_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedQuote(q);
                              setStatusNotes(q.adminNotes ?? '');
                            }}
                            className="rounded-xl border border-brand-black px-3 py-2 text-xs font-semibold text-brand-black hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue"
                          >
                            Detalhes
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedQuote && (
                  <div className="rounded-2xl border border-brand-blue/30 bg-brand-blue-tint/30 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-semibold text-brand-black">
                        Detalhe: {selectedQuote.referenceCode} — {selectedQuote.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSelectedQuote(null)}
                        className="text-xs font-semibold text-brand-grey-muted hover:text-brand-black"
                      >
                        Fechar
                      </button>
                    </div>
                    <p className="text-xs text-brand-black">{selectedQuote.description}</p>
                    <p className="text-xs text-brand-grey-muted">
                      Email: {selectedQuote.email} · Tel: {selectedQuote.phone} · Prazo:{' '}
                      {selectedQuote.desiredTimeline || 'Não definido'}
                    </p>
                    {selectedQuote.photoNames.length > 0 && (
                      <p className="text-xs text-brand-grey-muted">
                        Fotografias anexadas: {selectedQuote.photoNames.join(', ')}
                      </p>
                    )}
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={statusNotes}
                        onChange={(e) => setStatusNotes(e.target.value)}
                        placeholder="Notas internas de visita ou orçamento..."
                        className="flex-1 rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuoteStatusChange(selectedQuote.id, selectedQuote.status)
                        }
                        className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-semibold text-white"
                      >
                        Guardar nota
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeModule === 'clientes' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Clientes ({clients.length})
                </h2>
                {clients.length === 0 ? (
                  <p className="text-sm text-brand-grey-muted">
                    Os clientes aparecem automaticamente a partir dos pedidos recebidos.
                  </p>
                ) : (
                  <div className="divide-y divide-brand-grey-light text-xs">
                    {clients.map((c) => (
                      <div key={c.email} className="py-3 flex justify-between items-center">
                        <div>
                          <strong className="text-sm text-brand-black">{c.name}</strong>
                          <p className="text-brand-grey-muted">
                            {c.email} · {c.phone}
                          </p>
                        </div>
                        <span className="rounded-full bg-brand-ivory px-3 py-1 font-semibold">
                          {c.count} pedido(s)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule === 'projetos' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-6">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Projetos Publicados ({content.projects.length})
                </h2>
                <form
                  onSubmit={handleAddProject}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-brand-ivory/60 p-4"
                >
                  <input
                    type="text"
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="Título do novo projeto"
                    className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5 text-xs"
                    required
                  />
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as ProjectCategory)}
                    className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5 text-xs"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={pSummary}
                    onChange={(e) => setPSummary(e.target.value)}
                    placeholder="Resumo técnico da intervenção"
                    className="sm:col-span-2 rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5 text-xs"
                    required
                  />
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => pCoverInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-black bg-white px-4 py-2 text-xs font-semibold text-brand-black hover:bg-brand-ivory"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>{pCoverDataUrl ? 'Capa carregada ✓' : 'Carregar fotografia de capa'}</span>
                    </button>
                    <input
                      ref={pCoverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await processUploadedImage(f, { maxWidth: 1200 });
                        setPCoverDataUrl(url);
                      }}
                      className="hidden"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-brand-blue px-6 py-2 text-xs font-semibold text-white hover:bg-brand-blue-hover"
                    >
                      Adicionar Projeto ao Portefólio
                    </button>
                  </div>
                  {pSavedMsg && <p className="sm:col-span-2 text-xs text-emerald-700">{pSavedMsg}</p>}
                </form>

                <div className="divide-y divide-brand-grey-light text-xs">
                  {content.projects.map((p) => (
                    <div key={p.id} className="py-3 flex flex-wrap justify-between items-center gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.coverImage}
                          alt={p.title}
                          className="h-12 w-16 rounded-lg object-cover border border-brand-grey-light"
                        />
                        <div>
                          <strong className="text-sm text-brand-black">{p.title}</strong>
                          <p className="text-brand-grey-muted">
                            {p.category} · {p.stage}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 rounded-full border border-brand-grey-light px-3 py-1.5 font-semibold cursor-pointer hover:border-brand-blue">
                          <Camera className="h-3.5 w-3.5 text-brand-blue" />
                          <span>Trocar capa</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await processUploadedImage(f, { maxWidth: 1200 });
                              updateOverrides((prev) => ({
                                ...prev,
                                projectOverrides: {
                                  ...prev.projectOverrides,
                                  [p.id]: {
                                    ...(prev.projectOverrides?.[p.id] ?? {}),
                                    coverImage: url,
                                  },
                                },
                              }));
                            }}
                          />
                        </label>
                        {p.id.startsWith('prj_') && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteCustomProject(p.id);
                              await loadAll();
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remover</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModule === 'galeria' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Galeria de Registos de Obra
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {projects.flatMap((p) =>
                    p.gallery.map((img) => (
                      <div
                        key={`${p.id}-${img}`}
                        className="aspect-square overflow-hidden rounded-xl border border-brand-grey-light"
                      >
                        <img src={img} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                    )),
                  )}
                </div>
              </div>
            )}

            {activeModule === 'servicos' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Serviços Ativos ({content.services.length})
                </h2>
                <div className="space-y-4">
                  {content.services.map((s) => {
                    const draft = srvEdits[s.id] ?? { title: s.title, summary: s.summary };
                    return (
                      <div
                        key={s.id}
                        className="rounded-2xl border border-brand-grey-light bg-brand-ivory/40 p-4 flex flex-col sm:flex-row gap-4 items-start"
                      >
                        <div className="w-full sm:w-36 shrink-0 space-y-2">
                          <img
                            src={s.image}
                            alt={s.title}
                            className="aspect-[16/10] w-full rounded-xl object-cover border border-brand-grey-light"
                          />
                          <label className="inline-flex w-full justify-center items-center gap-1 rounded-full bg-[#171717] dark:bg-brand-blue px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer hover:bg-brand-blue">
                            <Camera className="h-3 w-3" />
                            <span>Trocar foto</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const url = await processUploadedImage(f, { maxWidth: 1400 });
                                updateOverrides((prev) => ({
                                  ...prev,
                                  serviceOverrides: {
                                    ...prev.serviceOverrides,
                                    [s.id]: {
                                      ...(prev.serviceOverrides?.[s.id] ?? {}),
                                      image: url,
                                    },
                                  },
                                }));
                              }}
                            />
                          </label>
                        </div>
                        <div className="flex-1 w-full space-y-2 text-xs">
                          <input
                            type="text"
                            value={draft.title}
                            onChange={(e) =>
                              setSrvEdits((prev) => ({
                                ...prev,
                                [s.id]: { ...draft, title: e.target.value },
                              }))
                            }
                            aria-label={`Título do serviço ${s.number}`}
                            className="w-full rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2 font-semibold text-sm text-brand-black"
                          />
                          <textarea
                            rows={2}
                            value={draft.summary}
                            onChange={(e) =>
                              setSrvEdits((prev) => ({
                                ...prev,
                                [s.id]: { ...draft, summary: e.target.value },
                              }))
                            }
                            aria-label={`Resumo do serviço ${s.number}`}
                            className="w-full rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3 py-2 text-xs text-brand-grey-muted"
                          />
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                updateOverrides((prev) => ({
                                  ...prev,
                                  serviceOverrides: {
                                    ...prev.serviceOverrides,
                                    [s.id]: {
                                      ...(prev.serviceOverrides?.[s.id] ?? {}),
                                      title: draft.title,
                                      summary: draft.summary,
                                    },
                                  },
                                }));
                                setSrvSavedId(s.id);
                                window.setTimeout(() => setSrvSavedId(null), 3000);
                              }}
                              className="rounded-full bg-brand-blue px-4 py-1.5 font-semibold text-white hover:bg-brand-blue-hover"
                            >
                              Guardar serviço
                            </button>
                            {srvSavedId === s.id && (
                              <span className="text-emerald-700 font-semibold">Guardado</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeModule === 'testemunhos' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-6">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Gestão de Testemunhos Autorizados ({testimonials.length})
                </h2>
                <form
                  onSubmit={handleAddTestimonial}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-brand-ivory/60 p-4"
                >
                  <input
                    type="text"
                    value={tAuthor}
                    onChange={(e) => setTAuthor(e.target.value)}
                    placeholder="Nome autorizado do cliente"
                    className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5 text-xs"
                    required
                  />
                  <input
                    type="text"
                    value={tContext}
                    onChange={(e) => setTContext(e.target.value)}
                    placeholder="Tipo de obra (ex.: Remodelação no Porto)"
                    className="rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={tQuote}
                    onChange={(e) => setTQuote(e.target.value)}
                    placeholder="Testemunho autorizado"
                    className="sm:col-span-2 rounded-xl border border-brand-grey-light bg-white dark:bg-[#1c2330] px-3.5 py-2.5 text-xs"
                    required
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-full bg-brand-blue py-2.5 text-xs font-semibold text-white"
                  >
                    Guardar e Publicar Testemunho
                  </button>
                </form>

                {testimonials.length === 0 ? (
                  <p className="text-xs text-brand-grey-muted">
                    Sem testemunhos registados. Enquanto estiver vazio, o website público apresenta
                    o bloco institucional sem avaliações inventadas.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {testimonials.map((t) => (
                      <div
                        key={t.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-grey-light p-4 text-xs"
                      >
                        <div>
                          <strong className="text-brand-black">{t.authorName}</strong>{' '}
                          <span className="text-brand-grey-muted">({t.projectContext})</span>
                          <p className="mt-1 text-brand-grey-muted">“{t.quote}”</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await toggleTestimonialApproval(t.id);
                              await loadAll();
                            }}
                            className={`shrink-0 rounded-full px-3.5 py-1.5 font-semibold ${
                              t.approved
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-brand-ivory text-brand-grey-muted'
                            }`}
                          >
                            {t.approved ? 'Visível' : 'Oculto'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteTestimonial(t.id);
                              await loadAll();
                            }}
                            aria-label={`Eliminar testemunho de ${t.authorName}`}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule === 'mensagens' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Mensagens de Contacto ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="text-sm text-brand-grey-muted">Ainda sem mensagens recebidas.</p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-brand-grey-light p-4 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <strong className="text-sm text-brand-black">
                            {m.subject} — {m.name}
                          </strong>
                          <button
                            type="button"
                            onClick={async () => {
                              await markMessageRead(m.id, !m.isRead);
                              await loadAll();
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-brand-ivory px-3 py-1 font-semibold"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-brand-blue" />
                            <span>{m.isRead ? 'Lida' : 'Marcar como lida'}</span>
                          </button>
                        </div>
                        <p className="text-brand-grey-muted">{m.message}</p>
                        <p className="text-[11px] text-brand-grey">
                          {m.email} {m.phone ? `· ${m.phone}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule === 'documentos' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Normas Técnicas & Documentação de Referência
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {EN_STANDARDS.map((std) => (
                    <div key={std.code} className="rounded-2xl border border-brand-grey-light p-4">
                      <strong className="text-brand-blue font-mono">{std.code}</strong>
                      <p className="font-semibold text-brand-black mt-1">{std.title}</p>
                      <p className="text-brand-grey-muted mt-1">{std.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModule === 'configuracoes' && (
              <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 space-y-5">
                <h2 className="font-display text-xl font-semibold text-brand-black">
                  Configurações Institucionais
                </h2>
                <form onSubmit={handleSaveCompanyInfo} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label htmlFor="cfg-phone" className="block font-semibold mb-1">
                      Telefone Principal
                    </label>
                    <input
                      id="cfg-phone"
                      type="text"
                      value={infoForm.phonePrimary}
                      onChange={(e) =>
                        setInfoForm((prev) => ({ ...prev, phonePrimary: e.target.value }))
                      }
                      className="w-full rounded-xl border border-brand-grey-light px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-email" className="block font-semibold mb-1">
                      Email Oficial
                    </label>
                    <input
                      id="cfg-email"
                      type="email"
                      value={infoForm.email}
                      onChange={(e) =>
                        setInfoForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full rounded-xl border border-brand-grey-light px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-slogan" className="block font-semibold mb-1">
                      Slogan
                    </label>
                    <input
                      id="cfg-slogan"
                      type="text"
                      value={infoForm.slogan}
                      onChange={(e) =>
                        setInfoForm((prev) => ({ ...prev, slogan: e.target.value }))
                      }
                      className="w-full rounded-xl border border-brand-grey-light px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-loc" className="block font-semibold mb-1">
                      Localização
                    </label>
                    <input
                      id="cfg-loc"
                      type="text"
                      value={infoForm.location}
                      onChange={(e) =>
                        setInfoForm((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="w-full rounded-xl border border-brand-grey-light px-3.5 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-4">
                    <button
                      type="submit"
                      className="rounded-full bg-brand-blue px-6 py-2.5 font-semibold text-white"
                    >
                      Guardar Configurações
                    </button>
                    {infoSavedMsg && (
                      <span className="text-emerald-700 font-medium">{infoSavedMsg}</span>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
