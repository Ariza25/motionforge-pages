---
name: landing-page-factory
description: >-
  Cria e personaliza Landing Pages Imersivas (Scrollytelling 3D / Apple-style / Awwwards)
  comerciais no motor MotionForge Pages. Ative quando o usuário pedir para criar uma nova página,
  adaptar a loja 3D para outro cliente, integrar um modelo .GLB ou personalizar visual/copy/catálogo.
---

# Landing Page Factory — Scrollytelling 3D (MotionForge Pages)

Este workspace contém uma landing page comercial **Scrollytelling 3D estilo Apple/Awwwards** (100% MIT/ISC) baseada em **React 19 + TypeScript + Tailwind CSS v4 + Three.js (`@react-three/fiber` & `@react-three/drei`) + Motion + Lenis**.

## 1. Personalizar ou Clonar para um Novo Cliente

1. **Clonar o preset base via CLI**:
   ```powershell
   node scripts/create-page.mjs --name="Nome da Loja" --base=vertice-mobile --niche="Apple & Flagships"
   ```
2. **Editar `src/presets/<slug>.ts`**:
   - Atualizar `brand` (`name`, `mark`, `whatsappNumber`, `location`, `instagramHandle`), `theme` e `seo`.
   - Configurar `immersive3D.finishes` (cores de titânio/acabamento que alternam ao vivo no smartphone 3D) e os **4 atos** (`01 Abertura`, `02 Câmeras Pro`, `03 Exploded View`, `04 Conversão`).
   - Opcional: para exibir um modelo `.glb` próprio (Blender/Spline), coloque o arquivo em `public/models/produto.glb` e defina `immersive3D.modelUrl: './models/produto.glb'`.
   - Atualizar `catalog.products` (`lacrado` e `seminovo`), `bento`, `process`, `testimonials`, `faq` e `modal`.

## 2. Regras de Performance & Acessibilidade WebGL

- Nunca chamar `setState` por pixel de scroll dentro do `<Canvas>` — manter sincronia via `progressRef` + `THREE.MathUtils.damp` no `useFrame`.
- Manter `dpr={[1, 1.75]}`, `<Environment frames={1}>` procedural com `<Lightformer>` e `SceneErrorBoundary`.
- Preservar suporte completo a `prefers-reduced-motion`, `<details>`/`<summary>` no FAQ e `<dialog>` nativo no modal de simulação/Trade-In.

## 3. Validação e Deploy (GitHub Pages)

```powershell
npm run typecheck
npm run build
git add -A
git commit -m "feat: nova loja 3D"
git push origin main
```
