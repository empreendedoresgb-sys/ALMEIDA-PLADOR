import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { CinematicHero } from '../components/CinematicHero';
import { Lazy3DScroll } from '../components/Lazy3DScroll';
import { ScrollVideoSection } from '../components/ScrollVideoSection';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { ProjectCard } from '../components/ProjectCard';
import { PhotoGallery } from '../components/PhotoGallery';
import { SalesFunnelSection } from '../components/SalesFunnelSection';
import { SocialMediaHub } from '../components/SocialMediaHub';
import { TikTokIcon } from '../components/SocialIcons';
import { ContactForm } from '../components/ContactForm';
import { BrandLogo } from '../components/BrandLogo';
import { EditableImage, EditableText } from '../components/Editable';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  EN_STANDARDS,
  MANIFESTO_PILLARS,
  QUALITY_PILLARS,
  WORK_PROCESS_STEPS,
} from '../data/site';
import { buildTrackedOutboundUrl } from '../lib/attribution';
import { PROJECT_CATEGORIES, type ProjectCategory } from '../data/projects';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../lib/usePageMeta';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  usePageMeta(
    'ALMEIDA PLADUR — Pladur, Tetos Falsos e Remodelações no Porto',
    'ALMEIDA PLADUR: soluções personalizadas em pladur, tetos falsos, isolamento térmico e acústico, barramento e remodelações no Porto e Região Norte.',
  );

  const pageRef = useRef<HTMLDivElement | null>(null);
  const { content, overrides, approvedTestimonials, updateOverrides } = useSiteContent();
  const [activeCategory, setActiveCategory] = useState<'Todos' | ProjectCategory>('Todos');

  const projects = content.projects;

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.featured).slice(0, 4),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Todos') return projects;
    return projects.filter((p) => p.category === activeCategory || p.tags.includes(activeCategory));
  }, [projects, activeCategory]);

  return (
    <div ref={pageRef}>
      {/* SECÇÃO 01 — CINEMATIC HERO */}
      <CinematicHero />

      {/* DESTAQUES SOBREPOSTOS (Assinatura do modelo de referência em grelha 4 colunas) */}
      <section
        aria-label="Obras em destaque"
        className="relative z-20 -mt-12 sm:-mt-16 pb-16 sm:pb-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">
                Registos Reais de Obra
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-normal text-brand-black">
                Obras e intervenções em curso
              </h2>
            </div>
            <Link
              to="/projetos"
              className="inline-flex items-center gap-2 rounded-full border border-brand-black px-5 py-2 text-xs font-semibold text-brand-black transition-colors hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue dark:hover:border-brand-blue"
            >
              <span>Ver portefólio completo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} variant="portrait" />
            ))}
          </div>
        </div>
      </section>

      {/* SECÇÃO 02 — MANIFESTO DA MARCA */}
      <section
        id="manifesto"
        className="relative overflow-hidden bg-white dark:bg-[#141922] py-20 sm:py-28 border-y border-brand-grey-light"
      >
        <img
          src="/media/service-pintura.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.07] dark:opacity-[0.10]"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 reveal-up space-y-5">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                {content.copy.manifestoEyebrow}
              </span>
              <EditableText
                as="h2"
                multiline
                label="Título do Manifesto"
                value={content.copy.manifestoTitle}
                onSave={(next) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, manifestoTitle: next },
                  }))
                }
                className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-brand-black"
              />
              <EditableText
                as="p"
                multiline
                label="Mensagem central da marca"
                value={content.brand.centralMessage}
                onSave={(next) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    brand: { ...prev.brand, centralMessage: next },
                  }))
                }
                className="text-base leading-relaxed text-brand-grey-muted"
              />
              <div className="pt-2 flex items-center gap-3">
                <BrandLogo variant="horizontal" heightClass="h-7" editable />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MANIFESTO_PILLARS.map((pillar) => (
                <div
                  key={pillar.code}
                  className="reveal-up rounded-2xl border border-brand-grey-light bg-brand-ivory/80 dark:bg-[#1b222e]/90 p-6 transition-colors hover:border-brand-blue/50 hover:bg-white dark:hover:bg-[#202836]"
                >
                  <span className="text-xs font-mono font-semibold text-brand-blue">
                    {pillar.code}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-brand-black">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-grey-muted">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECÇÃO 3D INTERATIVA — SCROLLINGCRAFT MODELO 3D (Lazy via IntersectionObserver) */}
      <Lazy3DScroll />

      {/* SECÇÃO 03 — SOBRE NÓS */}
      <section id="sobre" className="bg-brand-ivory py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 reveal-up space-y-6">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                {content.copy.aboutEyebrow}
              </span>
              <EditableText
                as="h2"
                label="Assinatura institucional"
                value={content.brand.signature}
                onSave={(next) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    brand: { ...prev.brand, signature: next },
                  }))
                }
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black"
              />
              <p className="text-base leading-relaxed text-brand-grey-muted">
                Sediada no {content.brand.location} e promovida por{' '}
                <strong className="font-semibold text-brand-black">{content.brand.promoter}</strong>, a{' '}
                <strong className="font-semibold text-brand-black">{content.brand.name}</strong> dedica-se à
                execução técnica de sistemas de gesso cartonado, remodelações e design de interiores
                e exteriores, com foco em soluções saudáveis e duradouras.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-5">
                  <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-blue">
                    Missão
                  </h3>
                  <EditableText
                    as="p"
                    multiline
                    label="Missão da empresa"
                    value={content.brand.mission}
                    onSave={(next) =>
                      updateOverrides((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, mission: next },
                      }))
                    }
                    className="mt-2 text-sm leading-relaxed text-brand-grey-muted"
                  />
                </div>
                <div className="rounded-2xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-5">
                  <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-blue">
                    Visão
                  </h3>
                  <EditableText
                    as="p"
                    multiline
                    label="Visão da empresa"
                    value={content.brand.vision}
                    onSave={(next) =>
                      updateOverrides((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, vision: next },
                      }))
                    }
                    className="mt-2 text-sm leading-relaxed text-brand-grey-muted"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/sobre"
                  className="inline-flex items-center gap-2 rounded-full bg-[#171717] dark:bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-blue dark:hover:bg-brand-blue-hover"
                >
                  <span>Conhecer a {content.brand.name}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs font-medium text-brand-grey-muted">
                  Lema: <strong className="text-brand-black">{content.brand.lema}</strong>
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 reveal-up">
              <div className="relative overflow-hidden rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-3 shadow-xl">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl">
                  <EditableImage
                    src={content.copy.aboutPhoto}
                    alt="Execução técnica de revestimento com isolamento e estrutura metálica"
                    loading="lazy"
                    decoding="async"
                    isCustom={Boolean(overrides.copy?.aboutPhoto)}
                    onUpload={(dataUrl) =>
                      updateOverrides((prev) => ({
                        ...prev,
                        copy: { ...prev.copy, aboutPhoto: dataUrl },
                      }))
                    }
                    onReset={() =>
                      updateOverrides((prev) => ({
                        ...prev,
                        copy: { ...prev.copy, aboutPhoto: undefined },
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-3 pb-1 text-xs text-brand-grey-muted">
                  <span className="font-semibold text-brand-black">
                    Registo de obra — {content.brand.location}
                  </span>
                  <span>Promotor: {content.brand.promoter}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECÇÃO 04 — ESPECIALIDADES (6 Serviços) */}
      <section id="servicos" className="bg-white dark:bg-[#141922] py-20 sm:py-28 border-y border-brand-grey-light">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                {content.copy.servicesEyebrow}
              </span>
              <EditableText
                as="h2"
                label="Título da secção de especialidades"
                value={content.copy.servicesTitle}
                onSave={(next) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, servicesTitle: next },
                  }))
                }
                className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-brand-black"
              />
            </div>
            <Link
              to="/servicos"
              className="inline-flex items-center gap-2 rounded-full border border-brand-black px-5 py-2.5 text-xs font-semibold text-brand-black hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue dark:hover:border-brand-blue transition-colors"
            >
              <span>Explorar todos os serviços</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {content.services.map((srv) => (
              <article
                key={srv.id}
                className="reveal-up flex flex-col overflow-hidden rounded-3xl border border-brand-grey-light bg-brand-ivory/40 dark:bg-[#19202b] transition-all duration-300 hover:border-brand-blue/50 hover:bg-white dark:hover:bg-[#1d2532] hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-brand-grey-light">
                  <EditableImage
                    src={srv.image}
                    alt={srv.title}
                    loading="lazy"
                    decoding="async"
                    isCustom={Boolean(overrides.serviceOverrides?.[srv.id]?.image)}
                    onUpload={(dataUrl) =>
                      updateOverrides((prev) => ({
                        ...prev,
                        serviceOverrides: {
                          ...prev.serviceOverrides,
                          [srv.id]: { ...(prev.serviceOverrides?.[srv.id] ?? {}), image: dataUrl },
                        },
                      }))
                    }
                    onReset={() =>
                      updateOverrides((prev) => ({
                        ...prev,
                        serviceOverrides: {
                          ...prev.serviceOverrides,
                          [srv.id]: { ...(prev.serviceOverrides?.[srv.id] ?? {}), image: undefined },
                        },
                      }))
                    }
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#171717] backdrop-blur-sm">
                    {srv.number} · Referência de serviço
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <EditableText
                      as="h3"
                      label={`Título — ${srv.title}`}
                      value={srv.title}
                      onSave={(next) =>
                        updateOverrides((prev) => ({
                          ...prev,
                          serviceOverrides: {
                            ...prev.serviceOverrides,
                            [srv.id]: { ...(prev.serviceOverrides?.[srv.id] ?? {}), title: next },
                          },
                        }))
                      }
                      className="font-display text-xl font-semibold text-brand-black"
                    />
                    <EditableText
                      as="p"
                      multiline
                      label={`Resumo — ${srv.title}`}
                      value={srv.summary}
                      onSave={(next) =>
                        updateOverrides((prev) => ({
                          ...prev,
                          serviceOverrides: {
                            ...prev.serviceOverrides,
                            [srv.id]: { ...(prev.serviceOverrides?.[srv.id] ?? {}), summary: next },
                          },
                        }))
                      }
                      className="mt-2 text-sm leading-relaxed text-brand-grey-muted"
                    />
                    <ul className="mt-4 space-y-1.5">
                      {srv.benefits.slice(0, 2).map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-brand-black/85">
                          <Check className="h-3.5 w-3.5 shrink-0 text-brand-blue mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded-xl bg-brand-ivory px-3 py-2 text-[11.5px] leading-relaxed text-brand-grey-muted">
                      <strong className="text-brand-black">Detalhe técnico:</strong> {srv.technicalDetail}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-brand-grey-light pt-4">
                    <span className="text-[11px] font-mono text-brand-grey">
                      {srv.enNorms.join(' · ')}
                    </span>
                    <Link
                      to={`/orcamento?servico=${encodeURIComponent(srv.title)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:text-brand-blue-hover"
                    >
                      <span>Pedir orçamento</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* VÍDEO CINEMATOGRÁFICO CONTROLADO PELO SCROLL */}
      <ScrollVideoSection />

      {/* SECÇÃO 05 — PROJETOS & GALERIA ARQUITETÓNICA */}
      <section id="projetos" className="bg-white dark:bg-[#141922] py-20 sm:py-28 border-y border-brand-grey-light">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                Portefólio de Trabalhos Reais
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-brand-black">
                Projetos executados e registos em obra.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar projetos por categoria">
              <button
                type="button"
                onClick={() => setActiveCategory('Todos')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  activeCategory === 'Todos'
                    ? 'bg-[#171717] dark:bg-brand-blue text-white'
                    : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
                }`}
              >
                Todos
              </button>
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    activeCategory === cat
                      ? 'bg-brand-blue text-white'
                      : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          <div className="mt-14 pt-12 border-t border-brand-grey-light space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                  Galeria Organizada de Obra
                </span>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-brand-black">
                  Registos fotográficos por especialidade
                </h3>
              </div>
            </div>
            <PhotoGallery compact maxItems={8} />
          </div>
        </div>
      </section>

      {/* SECÇÃO 06 — ANTES E DEPOIS INTERATIVO */}
      <section id="antes-depois" className="bg-brand-ivory py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="mb-10 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
              Transformação de Espaços
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black">
              Antes e Depois — arraste para comparar.
            </h2>
          </div>

          <BeforeAfterSlider />
        </div>
      </section>

      {/* FUNIL DE QUALIFICAÇÃO INTERATIVO */}
      <SalesFunnelSection />

      {/* VÍDEOS INSTAGRAM & CANAIS SOCIAIS */}
      <SocialMediaHub id="redes-e-videos" />

      {/* SECÇÃO 07 — PROCESSO DE TRABALHO (6 Etapas) */}
      <section id="processo" className="bg-white dark:bg-[#141922] py-20 sm:py-28 border-y border-brand-grey-light">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                Metodologia Transparente
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black">
                Do primeiro contacto à entrega com acompanhamento contínuo.
              </h2>
            </div>
            <Link
              to="/processo"
              className="inline-flex items-center gap-2 rounded-full border border-brand-black px-5 py-2.5 text-xs font-semibold text-brand-black hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue dark:hover:border-brand-blue transition-colors"
            >
              <span>Ver detalhes do processo</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WORK_PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="reveal-up relative rounded-3xl border border-brand-grey-light bg-brand-ivory/50 p-7"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-brand-black">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-brand-black/80">{item.summary}</p>
                <p className="mt-2 text-xs leading-relaxed text-brand-grey-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECÇÃO 08 — QUALIDADE E SEGURANÇA (Normas UE) */}
      <section id="qualidade" className="relative overflow-hidden bg-[#171717] text-white py-20 sm:py-28">
        <img
          src="/media/service-isolamento.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0b0f14]/94 via-[#0d131a]/88 to-[#090d12]/95"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                <ShieldCheck className="h-4 w-4" />
                <span>Conformidade Europeia e Segurança</span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                Rigor técnico alinhado com as normas EN e legislação portuguesa.
              </h2>
              <p className="text-sm leading-relaxed text-white/75">
                Todos os serviços respeitam critérios de segurança em obra (Diretiva 89/391/CEE),
                materiais certificados, gestão de resíduos de gesso e garantias legais aplicáveis.
              </p>
              <Link
                to="/qualidade-e-seguranca"
                className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white hover:bg-brand-blue-hover transition-colors"
              >
                <span>Consultar normas e garantias</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {QUALITY_PILLARS.map((qp) => (
                <div
                  key={qp.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
                >
                  <h3 className="font-display text-base font-semibold text-white">{qp.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">{qp.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 border-t border-white/10 pt-8">
            {EN_STANDARDS.map((std) => (
              <div
                key={std.code}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3"
              >
                <p className="text-xs font-mono font-semibold text-brand-blue">{std.code}</p>
                <p className="mt-1 text-xs text-white/85">{std.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECÇÃO 09 — TESTEMUNHOS (Zero avaliações fictícias) */}
      <section id="testemunhos" className="bg-brand-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          {approvedTestimonials.length > 0 ? (
            <div>
              <div className="mb-10 max-w-2xl">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                  Opinião dos Clientes
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold text-brand-black">
                  Testemunhos verificados e autorizados.
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {approvedTestimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-7 shadow-sm"
                  >
                    <p className="text-sm leading-relaxed text-brand-black">“{t.quote}”</p>
                    <footer className="mt-5 border-t border-brand-grey-light pt-4 text-xs">
                      <strong className="block text-brand-black">{t.authorName}</strong>
                      <span className="text-brand-grey-muted">{t.projectContext}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">
                  <UserCheck className="h-4 w-4" />
                  <span>Compromisso Institucional & Transparência</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-brand-black">
                  Avaliações reais, publicadas apenas com autorização expressa.
                </h2>
                <p className="text-sm leading-relaxed text-brand-grey-muted">
                  A ALMEIDA PLADUR não publica testemunhos fictícios. Os registos fotográficos de
                  obra e as opiniões de clientes são publicados exclusivamente após conclusão e
                  autorização formal dos proprietários ou parceiros.
                </p>
              </div>
              <Link
                to="/contactos"
                className="shrink-0 inline-flex items-center gap-2 rounded-full border border-brand-black px-6 py-3 text-sm font-semibold text-brand-black hover:bg-[#171717] hover:text-white dark:hover:bg-brand-blue dark:hover:border-brand-blue transition-colors"
              >
                <span>Partilhar feedback de obra</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECÇÃO 10 — PEDIDO DE ORÇAMENTO CTA */}
      <section className="relative overflow-hidden bg-brand-blue text-white py-16 sm:py-20">
        <img
          src="/media/service-barramento.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#054e75]/93 via-brand-blue/88 to-[#08334a]/94"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/85">
              <Sparkles className="h-4 w-4" />
              <span>{content.copy.ctaEyebrow}</span>
            </span>
            <EditableText
              as="h2"
              multiline
              label="Título da chamada para orçamento"
              value={content.copy.ctaTitle}
              onSave={(next) =>
                updateOverrides((prev) => ({ ...prev, copy: { ...prev.copy, ctaTitle: next } }))
              }
              className="font-display text-3xl sm:text-4xl font-semibold"
            />
            <EditableText
              as="p"
              multiline
              label="Descrição da chamada para orçamento"
              value={content.copy.ctaDescription}
              onSave={(next) =>
                updateOverrides((prev) => ({
                  ...prev,
                  copy: { ...prev.copy, ctaDescription: next },
                }))
              }
              className="text-sm sm:text-base text-white/90"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/orcamento"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#171717] shadow-lg hover:bg-[#f5f4f0] transition-colors"
            >
              <span>Solicitar Orçamento Agora</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={content.contacts.whatsappPrimaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* SECÇÃO 11 — CONTACTOS */}
      <section id="contactos" className="bg-white dark:bg-[#141922] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                Contactos
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-black">
                Fale diretamente com a nossa equipa técnica.
              </h2>
              <p className="text-sm leading-relaxed text-brand-grey-muted">
                Atendimento personalizado para particulares, arquitetos, imobiliárias e empresas de
                construção no Porto e Região Norte.
              </p>

              <div className="space-y-4 pt-2">
                <a
                  href={content.contacts.phonePrimaryHref}
                  className="flex items-center gap-4 rounded-2xl border border-brand-grey-light bg-brand-ivory/50 p-4 hover:border-brand-blue transition-colors"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="block text-xs text-brand-grey-muted">Telefone / WhatsApp</span>
                    <strong className="text-sm font-semibold text-brand-black">
                      {content.contacts.phonePrimary} · {content.contacts.phoneSecondary}
                    </strong>
                  </div>
                </a>

                <a
                  href={content.contacts.emailHref}
                  className="flex items-center gap-4 rounded-2xl border border-brand-grey-light bg-brand-ivory/50 p-4 hover:border-brand-blue transition-colors"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="block text-xs text-brand-grey-muted">Email oficial</span>
                    <strong className="text-sm font-semibold text-brand-black break-all">
                      {content.contacts.email}
                    </strong>
                  </div>
                </a>

                <div className="flex items-center gap-4 rounded-2xl border border-brand-grey-light bg-brand-ivory/50 p-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue-tint text-brand-blue">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="block text-xs text-brand-grey-muted">Área de atuação</span>
                    <strong className="text-sm font-semibold text-brand-black">
                      {content.brand.location}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={buildWhatsAppUrl(content.contacts.whatsappPrimaryHref)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={buildTrackedOutboundUrl(content.contacts.instagram, 'contact_section', 'ig')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue transition-colors"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={buildTrackedOutboundUrl(content.contacts.facebook, 'contact_section', 'fb')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue transition-colors"
                  >
                    <Facebook className="h-3.5 w-3.5" />
                    <span>Facebook</span>
                  </a>
                  {content.contacts.tiktok && (
                    <a
                      href={buildTrackedOutboundUrl(content.contacts.tiktok, 'contact_section', 'tiktok')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue transition-colors"
                    >
                      <TikTokIcon className="h-3.5 w-3.5" />
                      <span>TikTok</span>
                    </a>
                  )}
                  {content.contacts.linkedin && (
                    <a
                      href={buildTrackedOutboundUrl(content.contacts.linkedin, 'contact_section', 'linkedin')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue transition-colors"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  <a
                    href={buildMailtoUrl(content.contacts.emailHref)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-grey-light px-4 py-2 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Gmail</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-brand-grey-light bg-white dark:bg-[#151a22] p-6 sm:p-10 shadow-sm">
              <h3 className="font-display text-2xl font-semibold text-brand-black mb-6">
                Envie-nos uma mensagem
              </h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
