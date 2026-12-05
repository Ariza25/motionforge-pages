---
name: landing-page-factory
description: >-
  Cria novas Landing Pages Imersivas (Scrollytelling 3D / Apple-style / Awwwards) e Mini-Sites 3D
  comerciais no motor MotionForge Pages. Ative quando o usuário pedir para criar uma nova página,
  mini-site, cena 3D, integrar um modelo .GLB ou personalizar visual/copy/animações para um cliente.
---

# Landing Page Factory — Scrollytelling 3D & Immersive Web (MotionForge Pages)

Este workspace é uma fábrica modular e comercializável (100% MIT/ISC) de **Landing Pages Imersivas com Scrollytelling 3D (estilo Apple / Awwwards)** e **Mini-Sites 3D**.

## 1. Fluxo Obrigatório para Criar uma Nova Página de Cliente

1. **Escolher o arquétipo visual (`base`) e a escultura 3D (`immersive3D.archetype`)**:
   - **SaaS / Hardware / Tecnologia / Infoproduto Dark Apple-Style** → `aura-studio` (`archetype: 'spatial-monolith'`, `motionPreset: 'kinetic'`, `typography: 'sans-tech'`)
   - **Clínica / Cosméticos / Arquitetura / Serviços Luxo Light Editorial** → `lumiere-atelier` (`archetype: 'botanical-prism'`, `motionPreset: 'editorial'`, `typography: 'editorial-serif'`)
   - **Profissional Liberal / Portfólio / Mini-Site 3D Compacto** → `rafael-minisite` (`archetype: 'architect-cube'`, `layoutMode: 'minisite'`, `motionPreset: 'snappy'`)

2. **Gerar o arquivo de preset via CLI**:
   ```powershell
   node scripts/create-page.mjs --name="Nome da Marca" --base=aura-studio --niche="Nicho"
   ```

3. **Personalizar a Narrativa 3D (4 Atos) e Identidade em `src/presets/<slug>.ts`**:
   - **Ato 1 (`align: 'center'`)**: Abertura monumental com headline forte e `highlightWord`.
   - **Ato 2 (`align: 'right'`)**: Câmera orbita para a direita enquadrando o objeto 3D à esquerda; destacar qualidade/materiais + métrica.
   - **Ato 3 (`align: 'left'`)**: Assinatura **Exploded View** (as camadas 3D se separam no espaço enquanto o texto entra à esquerda com chips técnicos).
   - **Ato 4 (`align: 'center'`)**: Reconstrução do objeto 3D + CTA principal de conversão.
   - **Modelo 3D personalizado (`.glb` / `.gltf`)**: Para exibir o produto real do cliente (tênis, relógio, frasco, dispositivo, maquete), coloque o arquivo em `public/models/produto.glb` e defina `immersive3D.modelUrl: './models/produto.glb'`.

4. **Regras de Performance & Acessibilidade WebGL**:
   - Nunca chamar `setState` por pixel de scroll dentro do `<Canvas>` — manter sincronia via `progressRef` + `THREE.MathUtils.damp` no `useFrame`.
   - Manter `dpr={[1, 1.75]}`, `<Environment frames={1}>` procedural com `<Lightformer>` (zero HDR externo quebrado) e `SceneErrorBoundary`.
   - Respeitar `prefers-reduced-motion` (desativa Lenis, trava rotação orbital e exibe os 4 capítulos empilhados de forma legível).

5. **Build Comercial & Deploy (GitHub Pages / Cloudflare / Vercel)**:
   ```powershell
   $env:VITE_DEFAULT_PRESET="<slug-do-cliente>"; $env:VITE_SHOW_STUDIO_BAR="false"; npm run build
   ```
   Confirmar que `npm run typecheck` e `npm run build` concluem com código 0 antes de fazer `git push` para `main`.
