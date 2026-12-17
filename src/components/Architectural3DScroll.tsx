import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

interface StageInfo {
  step: string;
  title: string;
  norm: string;
  description: string;
}

const STAGES: StageInfo[] = [
  {
    step: '01',
    title: 'Estrutura Galvanizada',
    norm: 'EN 13964 · Montagem a Laser',
    description:
      'Fixação de calhas perimetrais com banda acústica e prumos verticais em aço galvanizado, garantindo alinhamento estrutural preciso.',
  },
  {
    step: '02',
    title: 'Isolamento Térmico e Acústico',
    norm: 'EN 13162 · EN ISO 717',
    description:
      'Preenchimento integral da cavidade com lã mineral certificada para atenuação sonora entre divisões e conforto térmico duradouro.',
  },
  {
    step: '03',
    title: 'Placas de Pladur',
    norm: 'EN 520 · Standard / Hidrófuga',
    description:
      'Aparafusamento calibrado das placas de gesso cartonado (standard ou hidrófugas em zonas húmidas) formando planos perfeitamente nivelados.',
  },
  {
    step: '04',
    title: 'Barramento & Sanca LED',
    norm: 'Acabamento Q3 / Q4',
    description:
      'Armadura de juntas, barramento fino contínuo e integração de teto rebaixado com sanca para iluminação LED indireta.',
  },
  {
    step: '05',
    title: 'Espaço Transformado',
    norm: 'Entrega & Garantia Formal',
    description:
      'Superfícies pintadas, conforto acústico, eficiência energética e uma estética contemporânea pronta a habitar.',
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function segmentProgress(global: number, start: number, end: number): number {
  return clamp01((global - start) / (end - start));
}

export function Architectural3DScroll() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [webglActive, setWebglActive] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeIndex = Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length * 0.999));

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // GSAP ScrollTrigger pinning on desktop
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=1600',
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            setProgress(self.progress);
          },
        });
      });

      mm.add('(max-width: 1023px)', () => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top 75%',
          end: 'bottom 30%',
          scrub: 0.4,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            setProgress(self.progress);
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Three.js WebGL cutaway scene with mandatory try/catch fallback
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglActive(false);
      return;
    }

    setWebglActive(true);
    const scene = new THREE.Scene();

    const width = host.clientWidth || 640;
    const height = host.clientHeight || 460;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(5.4, 3.8, 6.2);
    camera.lookAt(0, 1.1, 0);

    // Architectural studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.35);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x087db8, 0.55);
    rimLight.position.set(-6, 3, -4);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Base architectural floor slab
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xe9e8e5, roughness: 0.85, metalness: 0.05 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 3.4), floorMat);
    floor.position.set(0, -0.07, 0);
    rootGroup.add(floor);

    // Subtle floor blueprint grid
    const grid = new THREE.GridHelper(5.0, 10, 0x087db8, 0xd4d2cd);
    grid.position.y = 0.005;
    rootGroup.add(grid);

    // Stage 1: Galvanized steel studs & tracks
    const steelGroup = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.35, metalness: 0.78 });
    const bottomTrack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 0.14), steelMat);
    bottomTrack.position.set(0, 0.03, -0.6);
    const topTrack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 0.14), steelMat);
    topTrack.position.set(0, 2.45, -0.6);
    steelGroup.add(bottomTrack, topTrack);

    const studs: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const stud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 0.12), steelMat);
      stud.position.set(-1.95 + i * 0.78, 1.22, -0.6);
      steelGroup.add(stud);
      studs.push(stud);
    }
    // Ceiling channels
    for (let j = 0; j < 4; j++) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.05, 0.08), steelMat);
      ch.position.set(0, 2.52, -0.45 + j * 0.55);
      steelGroup.add(ch);
    }
    rootGroup.add(steelGroup);

    // Stage 2: Mineral wool insulation batts
    const woolGroup = new THREE.Group();
    const woolMat = new THREE.MeshStandardMaterial({ color: 0xc29e68, roughness: 0.95, metalness: 0.02 });
    const woolBatts: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const batt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.28, 0.09), woolMat);
      batt.position.set(-1.56 + i * 0.78, 1.22, -0.6);
      woolGroup.add(batt);
      woolBatts.push(batt);
    }
    rootGroup.add(woolGroup);

    // Stage 3: Gypsum Pladur panels (front wall & ceiling)
    const pladurGroup = new THREE.Group();
    const pladurMat = new THREE.MeshStandardMaterial({ color: 0xd9eaee, roughness: 0.75, metalness: 0.02 });
    const wallPanels: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.4, 0.045), pladurMat);
      panel.position.set(-1.39 + i * 1.4, 1.22, -0.5);
      pladurGroup.add(panel);
      wallPanels.push(panel);
    }
    const ceilingPanel = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.05, 2.1), pladurMat);
    ceilingPanel.position.set(0, 2.46, 0.42);
    pladurGroup.add(ceilingPanel);
    rootGroup.add(pladurGroup);

    // Stage 4: Smooth Q4 surface + LED cove lighting
    const finishGroup = new THREE.Group();
    const finishMat = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.65, metalness: 0.02 });
    const finishWall = new THREE.Mesh(new THREE.BoxGeometry(4.24, 2.42, 0.03), finishMat);
    finishWall.position.set(0, 1.22, -0.465);
    finishGroup.add(finishWall);

    const sancaFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.5), finishMat);
    sancaFrame.position.set(0, 2.38, 0.45);
    finishGroup.add(sancaFrame);

    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffe4b8, transparent: true, opacity: 0 });
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.035, 1.56), ledMat);
    ledStrip.position.set(0, 2.44, 0.45);
    finishGroup.add(ledStrip);
    rootGroup.add(finishGroup);

    // Stage 5: Blueprint & Brand Blue accent lines
    const accentMat = new THREE.LineBasicMaterial({ color: 0x087db8, transparent: true, opacity: 0 });
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(4.3, 2.52, 2.2));
    const blueprintWire = new THREE.LineSegments(edges, accentMat);
    blueprintWire.position.set(0, 1.25, 0.35);
    rootGroup.add(blueprintWire);

    let rafId = 0;
    const renderFrame = () => {
      const p = progressRef.current;

      const s1 = segmentProgress(p, 0.0, 0.25);
      const s2 = segmentProgress(p, 0.2, 0.45);
      const s3 = segmentProgress(p, 0.4, 0.65);
      const s4 = segmentProgress(p, 0.6, 0.85);
      const s5 = segmentProgress(p, 0.8, 1.0);

      // Animate steel studs rising into place
      studs.forEach((st, idx) => {
        const local = clamp01(s1 * 1.4 - idx * 0.08);
        st.scale.y = Math.max(0.05, local);
        st.position.y = 0.03 + 1.19 * Math.max(0.05, local);
      });
      steelGroup.visible = s1 > 0.01;

      // Animate wool batts sliding in
      woolBatts.forEach((batt, idx) => {
        const local = clamp01(s2 * 1.5 - idx * 0.1);
        batt.visible = local > 0.02;
        batt.position.z = -0.6 - (1 - local) * 0.8;
      });

      // Animate gypsum panels closing
      wallPanels.forEach((panel, idx) => {
        const local = clamp01(s3 * 1.4 - idx * 0.12);
        panel.visible = local > 0.02;
        panel.position.z = -0.5 + (1 - local) * 0.9;
      });
      ceilingPanel.visible = s3 > 0.15;
      ceilingPanel.position.y = 2.46 + (1 - s3) * 0.7;

      // Finish Q4 wall & warm LED cove
      finishGroup.visible = s4 > 0.05;
      finishWall.position.z = -0.465 + (1 - s4) * 0.25;
      sancaFrame.position.y = 2.38 + (1 - s4) * 0.35;
      ledMat.opacity = s4 * 0.95;

      // Brand Blue architectural wire & gentle camera orbit
      accentMat.opacity = s5 * 0.65;
      rootGroup.rotation.y = -0.22 + p * 0.44;
      camera.position.x = 5.4 - p * 0.9;
      camera.position.y = 3.8 - p * 0.45;
      camera.lookAt(0, 1.15, 0);

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);

    const onResize = () => {
      if (!host || !renderer) return;
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer?.dispose();
    };
  }, []);

  const jumpToStage = (idx: number) => {
    const p = idx / (STAGES.length - 1);
    progressRef.current = p;
    setProgress(p);
  };

  return (
    <section
      ref={sectionRef}
      id="modelo-3d"
      aria-label="Modelo arquitetónico 3D em camadas de pladur"
      className="relative bg-brand-black text-white py-16 lg:py-0 lg:min-h-screen flex items-center overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-14 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: 3D Stage (WebGL or CSS 3D fallback) */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80">
                <span className="h-2 w-2 rounded-full bg-brand-blue" />
                <span>Engenharia de Camadas 3D · Scroll Interativo</span>
              </span>
              <span className="text-xs font-mono text-white/60">
                {String(activeIndex + 1).padStart(2, '0')} / 05
              </span>
            </div>

            <div className="relative h-[340px] sm:h-[420px] lg:h-[500px] w-full rounded-3xl border border-white/10 bg-gradient-to-br from-[#1f1f21] via-[#171717] to-[#0f161b] overflow-hidden shadow-2xl">
              {webglActive ? (
                <div ref={canvasHostRef} className="h-full w-full" />
              ) : (
                /* Fallback 3D perspective architectural cutaway synced to progress */
                <div className="flex h-full w-full items-center justify-center p-8" style={{ perspective: '900px' }}>
                  <div
                    className="relative h-64 w-80 transition-transform duration-300"
                    style={{ transform: `rotateY(${-18 + progress * 36}deg) rotateX(8deg)` }}
                  >
                    <div
                      className="absolute inset-0 rounded-xl border-2 border-[#9aa0a6] bg-[#9aa0a6]/15 transition-opacity"
                      style={{ opacity: Math.min(1, progress * 4 + 0.3) }}
                    />
                    <div
                      className="absolute inset-3 rounded-lg bg-[#c29e68]/65 transition-all"
                      style={{
                        opacity: segmentProgress(progress, 0.2, 0.45),
                        transform: 'translateZ(20px)',
                      }}
                    />
                    <div
                      className="absolute inset-2 rounded-lg bg-[#d9eaee]/80 border border-white/40 transition-all"
                      style={{
                        opacity: segmentProgress(progress, 0.4, 0.65),
                        transform: 'translateZ(42px)',
                      }}
                    />
                    <div
                      className="absolute inset-1 rounded-xl bg-brand-ivory/95 border-2 border-brand-blue/60 shadow-[0_0_30px_rgba(255,228,184,0.45)] transition-all"
                      style={{
                        opacity: segmentProgress(progress, 0.6, 0.9),
                        transform: 'translateZ(64px)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Subtle HUD overlay inside canvas */}
              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-white/75">
                <span className="rounded-full bg-black/50 px-3 py-1 backdrop-blur-sm">
                  Sistema construtivo multicamada
                </span>
                <span className="rounded-full bg-black/50 px-3 py-1 backdrop-blur-sm">
                  {STAGES[activeIndex].norm}
                </span>
              </div>
            </div>
          </div>

          {/* Right: 5-stage narrative stepper */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">
                Anatomia do Sistema ALMEIDA PLADUR
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Da estrutura oculta ao acabamento perfeito.
              </h2>
            </div>

            <div className="space-y-2.5">
              {STAGES.map((stage, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    className={`w-full text-left rounded-2xl border p-4 transition-all duration-300 ${
                      isActive
                        ? 'border-brand-blue bg-white/10 shadow-lg'
                        : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                            isActive ? 'bg-brand-blue text-white' : 'bg-white/10 text-white/70'
                          }`}
                        >
                          {stage.step}
                        </span>
                        <span className="font-display text-base font-semibold text-white">
                          {stage.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-white/55 hidden sm:inline">{stage.norm}</span>
                    </div>
                    {isActive && (
                      <p className="mt-2.5 pl-10 text-sm leading-relaxed text-white/80">
                        {stage.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
