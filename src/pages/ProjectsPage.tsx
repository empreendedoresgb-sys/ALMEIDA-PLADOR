import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProjectCard } from '../components/ProjectCard';
import { PROJECT_CATEGORIES, type ProjectCategory } from '../data/projects';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../lib/usePageMeta';

export function ProjectsPage() {
  usePageMeta(
    'Projetos e Registos de Obra — ALMEIDA PLADUR',
    'Galeria de trabalhos realizados e registos reais de obra em pladur, tetos falsos, isolamento e remodelações pela ALMEIDA PLADUR.',
  );

  const { content } = useSiteContent();
  const projects = content.projects;
  const [category, setCategory] = useState<'Todos' | ProjectCategory>('Todos');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk = category === 'Todos' || p.category === category || p.tags.includes(category);
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.servicesUsed.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [projects, category, query]);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14 space-y-12">
        <header className="max-w-3xl space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
            Portefólio Real · Zero Imagens Genéricas
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-brand-black">
            Projetos e registos em obra.
          </h1>
          <p className="text-base leading-relaxed text-brand-grey-muted">
            Cada projeto desta galeria documenta trabalhos executados pela nossa equipa — desde a
            estrutura metálica e isolamento até ao acabamento final.
          </p>
        </header>

        {/* Filters + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-brand-grey-light bg-white p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('Todos')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                category === 'Todos'
                  ? 'bg-brand-black text-white'
                  : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
              }`}
            >
              Todos ({projects.length})
            </button>
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-brand-blue text-white'
                    : 'bg-brand-ivory text-brand-black hover:bg-brand-grey-light'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="relative flex items-center w-full lg:w-72">
            <Search className="absolute left-3.5 h-4 w-4 text-brand-grey" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar projeto ou serviço..."
              aria-label="Pesquisar projetos"
              className="w-full rounded-full border border-brand-grey-light bg-brand-ivory/60 py-2.5 pl-10 pr-4 text-xs focus:border-brand-blue focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-brand-grey-light bg-white p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-brand-black">
              Nenhum projeto encontrado para este filtro.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('Todos');
                setQuery('');
              }}
              className="rounded-full bg-brand-blue px-5 py-2 text-xs font-semibold text-white"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
