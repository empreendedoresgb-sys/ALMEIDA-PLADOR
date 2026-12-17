# Relatório de Auditoria de Referência e Identidade — ALMEIDA PLADUR

> Cumprimento da **Parte II do Master Book of Charges**: análise exaustiva do modelo de referência (`travel-booking.html` / `travel-bookin.PNG`) e inventário fiel dos materiais oficiais da **ALMEIDA PLADUR**.

---

## 1. Análise dos 24 Pontos do Website de Referência (`travel-booking.html` / `travel-bookin.PNG`)

1. **Direção artística:** Editorial minimalista de alto impacto visual, com predominância de superfícies claras, tipografia generosa e fotografia arquitetónica em ecrã inteiro.
2. **Personalidade da marca:** Precisa, acolhedora e contemporânea — adaptada para a solidez técnica e elegância residencial/comercial da **ALMEIDA PLADUR** (*"A arte de saber viver."*).
3. **Estrutura e hierarquia:** Hero cinematográfico em `100vh` → grelha editorial sobreposta (`margin-top` negativo suave) → secções narrativas → detalhe de projeto com galeria lateral e painel de ação fixo.
4. **Sistema de grelha:** Contentor fluido com margens laterais responsivas (`clamp(20px, 8vw, 140px)`) e grelha de 4 colunas em desktop / 2 em tablet / 1 em mobile.
5. **Espaçamento e alinhamento:** Ritmo amplo entre blocos (`py-20` a `py-28`), títulos alinhados à esquerda com linha auxiliar minimalista.
6. **Navegação e comportamento do menu:** Barra fixa de `74px` com separador vertical após a marca, transparente com texto branco e linha inferior subtil sobre o hero, transitando suavemente para fundo sólido translúcido após scroll.
7. **Composição do hero:** Fotografia/vídeo em segundo plano, título monumental em caixa alta com máscara de gradiente, carris orbitais à direita e barra flutuante interativa na base inferior.
8. **Tipografia:** Na referência: `Gilda Display` + `Urbanist`. Para **ALMEIDA PLADUR**: **Manrope** (300–700, títulos e display arquitetónico) e **Inter** (300–600, corpo e interface), carregadas localmente via `@fontsource`.
9. **Sistema cromático:** Na referência: pêssego/areia (`#f7d9c6`). Para **ALMEIDA PLADUR**: evolução fiel da marca oficial — Marfim `#F5F4F0` e Branco `#FFFFFF` (~70%), Preto `#171717` e Cinzento `#777475` / `#E9E8E5` (~20%), Azul institucional `#087DB8` (~10%).
10. **Botões e estados de interação:** Botões em pílula (`rounded-full` / `rounded-xl`) com transições `cubic-bezier(0.16, 1, 0.3, 1)`, contraste AA garantido e estados de foco visíveis.
11. **Cartões e contentores:** Cartões verticais `203/268` nos destaques sobrepostos ao hero, com etiqueta translúcida (`backdrop-blur`), gradiente inferior legível e zoom subtil na imagem ao passar o cursor.
12. **Secções visíveis:** Hero com seleção rápida + destaques sobrepostos + secções institucionais, serviços, portefólio, antes/depois, processo, qualidade, testemunhos, orçamento e contactos.
13. **Fotografia e recursos gráficos:** Separação clara entre fotografias reais de obra (`Registo de obra`) e visualizações de referência de serviço (`Referência de serviço`).
14. **Ícones:** Traço fino consistente (`lucide-react`, `strokeWidth={1.6}`).
15. **Animações:** Revelação palavra-a-palavra no hero, transição por máscara horizontal suave entre slides, e *scroll storytelling* 3D + vídeo controlado pelo scroll via GSAP `ScrollTrigger`.
16. **Interações hover:** Sublinhado direcional nos links da barra de navegação, elevação ligeira de cartões (`-translate-y-1.5`) e escala nas miniaturas orbitais.
17. **Microinterações:** Stepper numérico na barra rápida do hero e no formulário de orçamento; feedback instantâneo de validação.
18. **Efeitos de scroll:** Corte arquitetónico 3D em WebGL (5 etapas de montagem em pladur) e reprodução de vídeo bidirecional sincronizada com o scroll (`requestAnimationFrame` + gating `seeking`/`seeked`).
19. **Transições entre secções:** Degradê suave na base do hero para fundir a cena cinematográfica com o fundo marfim `#F5F4F0`.
20. **Adaptação mobile:** Ocultação limpa dos anéis orbitais em ecrãs `<768px`, substituição por indicadores discretos, barra flutuante empilhada e menu hambúrguer acessível.
21. **Acessibilidade:** Respeito integral por `prefers-reduced-motion`, controlos por teclado no comparador Antes/Depois e na galeria, textos alternativos descritivos e contraste mínimo AA.
22. **Desempenho:** Imagens otimizadas em `public/media/`, vídeo comprimido em H.264 com keyframes frequentes (`-g 2`) e `+faststart`, carregamento preguiçoso fora da dobra inicial e code-splitting por bibliotecas (`three`, `gsap`).
23. **Consistência visual:** Preservação integral dos ficheiros SVG oficiais da **ALMEIDA PLADUR** sem distorção nem inversão cromática.
24. **Perceção premium:** Combinação de tipografia de grande formato, profundidade espacial 3D controlada pelo scroll e transparência rigorosa sobre os trabalhos reais da empresa.

---

## 2. Inventário de Materiais Oficiais e Tratamento de Honestidade

- **Logótipos oficiais preservados:** `LOGO WEB ALMEIDA PLADUR-01.svg` (empilhado), `02.svg`, `3.svg`, `04.svg` (horizontal) e `favicon.svg` derivado apenas por recorte de `viewBox` ao emblema AP.
- **Contactos verificados:** Promotor **Nandinho de Almeida** · Porto e Região Norte, Portugal · `+351 937 242 582` / `+351 935 776 512` · `almeidanandinho2012@gmail.com` · Instagram `@almeida_pladur` · Facebook oficial.
- **Registo de obras reais (`Registo de obra`):** 20 fotografias reais de obra curadas e deduplicadas (excluindo duplicados `*0001.jpg` e imagens com marcas d'água externas).
- **Imagens ilustrativas de serviço (`Referência de serviço`):** 7 fotografias de especialidades e 2 pares Antes/Depois identificados explicitamente como exemplos visuais de transformação.
- **Dados não fabricados:** Zero avaliações fictícias, zero anos de atividade ou contagens inventadas. A secção de Testemunhos exibe o compromisso institucional até existirem avaliações reais aprovadas no painel `/admin`.
