import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ProjectItem } from '../data/projects';
import {
  estimateStorageUsageBytes,
  loadOverrides,
  parseBackupJson,
  resetOverrides,
  resolveSiteContent,
  saveOverrides,
  serializeBackup,
  type ResolvedSiteContent,
  type SiteContentOverrides,
} from '../services/contentStore';
import {
  findActiveAdminByEmail,
  getAuthorizedAdmins,
  getCustomProjects,
  getTestimonials,
  type AdminUser,
  type TestimonialRecord,
} from '../services/repository';

const EDIT_MODE_SESSION_KEY = 'ap_edit_mode_v1';
const ADMIN_SESSION_EMAIL_KEY = 'ap_admin_session_email_v1';

interface SiteContentContextValue {
  content: ResolvedSiteContent;
  overrides: SiteContentOverrides;
  testimonials: TestimonialRecord[];
  approvedTestimonials: TestimonialRecord[];
  authorizedAdmins: AdminUser[];
  currentAdmin: AdminUser | null;
  setCurrentAdmin: (admin: AdminUser | null) => void;
  editMode: boolean;
  setEditMode: (active: boolean) => void;
  isAdminAuthenticated: boolean;
  storageLabel: string;
  lastError: string | null;
  clearError: () => void;
  updateOverrides: (
    updater: (prev: SiteContentOverrides) => SiteContentOverrides,
  ) => boolean;
  resetAll: () => void;
  refreshDynamic: () => Promise<void>;
  refreshAdmins: () => Promise<void>;
  exportBackup: () => string;
  importBackup: (raw: string) => { ok: true } | { ok: false; error: string };
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<SiteContentOverrides>(() => loadOverrides());
  const [customProjects, setCustomProjects] = useState<ProjectItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [authorizedAdmins, setAuthorizedAdmins] = useState<AdminUser[]>([]);
  const [currentAdmin, setCurrentAdminState] = useState<AdminUser | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const [rawEditMode, setRawEditMode] = useState<boolean>(() => {
    try {
      return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(EDIT_MODE_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const refreshDynamic = useCallback(async () => {
    const [cp, tst] = await Promise.all([getCustomProjects(), getTestimonials(false)]);
    setCustomProjects(cp);
    setTestimonials(tst);
  }, []);

  const refreshAdmins = useCallback(async () => {
    const list = await getAuthorizedAdmins();
    setAuthorizedAdmins(list);
    setCurrentAdminState((prev) => {
      if (!prev) return null;
      const stillActive = list.find(
        (a) => a.email.toLowerCase() === prev.email.toLowerCase() && a.active,
      );
      if (!stillActive) {
        try {
          sessionStorage.removeItem(ADMIN_SESSION_EMAIL_KEY);
          sessionStorage.removeItem(EDIT_MODE_SESSION_KEY);
        } catch {
          // Ignore
        }
        return null;
      }
      return stillActive;
    });
  }, []);

  useEffect(() => {
    void refreshDynamic();
    void refreshAdmins();

    // Verify any existing sessionStorage admin email against authorized active admins
    try {
      const savedEmail =
        typeof sessionStorage !== 'undefined'
          ? sessionStorage.getItem(ADMIN_SESSION_EMAIL_KEY)
          : null;
      if (savedEmail) {
        void findActiveAdminByEmail(savedEmail).then((admin) => {
          if (admin) {
            setCurrentAdminState(admin);
          } else {
            sessionStorage.removeItem(ADMIN_SESSION_EMAIL_KEY);
            sessionStorage.removeItem(EDIT_MODE_SESSION_KEY);
            setRawEditMode(false);
          }
        });
      } else {
        sessionStorage.removeItem(EDIT_MODE_SESSION_KEY);
        setRawEditMode(false);
      }
    } catch {
      // Ignore
    }
  }, [refreshDynamic, refreshAdmins]);

  const isAdminAuthenticated = Boolean(currentAdmin && currentAdmin.active);
  const editMode = isAdminAuthenticated && rawEditMode;

  const setCurrentAdmin = useCallback((admin: AdminUser | null) => {
    const valid = admin && admin.active ? admin : null;
    setCurrentAdminState(valid);
    try {
      if (valid) {
        sessionStorage.setItem(ADMIN_SESSION_EMAIL_KEY, valid.email);
      } else {
        sessionStorage.removeItem(ADMIN_SESSION_EMAIL_KEY);
        sessionStorage.removeItem(EDIT_MODE_SESSION_KEY);
        setRawEditMode(false);
      }
    } catch {
      // Ignore
    }
  }, []);

  const setEditMode = useCallback(
    (active: boolean) => {
      if (active && !isAdminAuthenticated) {
        setLastError('Acesso restrito: apenas administradores autorizados podem ativar o modo de edição.');
        return;
      }
      setRawEditMode(active);
      try {
        if (active) {
          sessionStorage.setItem(EDIT_MODE_SESSION_KEY, '1');
        } else {
          sessionStorage.removeItem(EDIT_MODE_SESSION_KEY);
        }
      } catch {
        // Ignore
      }
    },
    [isAdminAuthenticated],
  );

  const updateOverrides = useCallback(
    (updater: (prev: SiteContentOverrides) => SiteContentOverrides) => {
      if (!isAdminAuthenticated) {
        setLastError('Acesso restrito: apenas administradores autorizados podem efetuar alterações no site.');
        return false;
      }
      let ok = true;
      setOverrides((prev) => {
        const next = updater(prev);
        const res = saveOverrides(next);
        if (!res.ok) {
          ok = false;
          setLastError(res.error);
          return prev;
        }
        setLastError(null);
        return next;
      });
      return ok;
    },
    [isAdminAuthenticated],
  );

  const resetAll = useCallback(() => {
    if (!isAdminAuthenticated) {
      setLastError('Acesso restrito: apenas administradores autorizados podem restaurar o conteúdo.');
      return;
    }
    resetOverrides();
    setOverrides({});
    setLastError(null);
  }, [isAdminAuthenticated]);

  const exportBackup = useCallback(() => serializeBackup(overrides), [overrides]);

  const importBackup = useCallback(
    (raw: string): { ok: true } | { ok: false; error: string } => {
      if (!isAdminAuthenticated) {
        const msg = 'Acesso restrito: apenas administradores autorizados podem importar backups.';
        setLastError(msg);
        return { ok: false, error: msg };
      }
      try {
        const parsed = parseBackupJson(raw);
        const saved = saveOverrides(parsed);
        if (!saved.ok) {
          setLastError(saved.error);
          return { ok: false, error: saved.error };
        }
        setOverrides(parsed);
        setLastError(null);
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Backup inválido.';
        setLastError(msg);
        return { ok: false, error: msg };
      }
    },
    [isAdminAuthenticated],
  );

  const content = useMemo(
    () => resolveSiteContent(overrides, customProjects),
    [overrides, customProjects],
  );

  const approvedTestimonials = useMemo(
    () => testimonials.filter((t) => t.approved),
    [testimonials],
  );

  const storageBytes = useMemo(() => {
    void overrides;
    return estimateStorageUsageBytes();
  }, [overrides]);

  const storageLabel = useMemo(() => {
    if (storageBytes < 1024) return `${storageBytes} B utilizados`;
    if (storageBytes < 1024 * 1024) return `${(storageBytes / 1024).toFixed(1)} KB utilizados`;
    return `${(storageBytes / (1024 * 1024)).toFixed(2)} MB utilizados`;
  }, [storageBytes]);

  const value: SiteContentContextValue = {
    content,
    overrides,
    testimonials,
    approvedTestimonials,
    authorizedAdmins,
    currentAdmin,
    setCurrentAdmin,
    editMode,
    setEditMode,
    isAdminAuthenticated,
    storageLabel,
    lastError,
    clearError: () => setLastError(null),
    updateOverrides,
    resetAll,
    refreshDynamic,
    refreshAdmins,
    exportBackup,
    importBackup,
  };

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent deve ser utilizado dentro de SiteContentProvider.');
  }
  return ctx;
}
