# MotionForge Pages — Engine de Scrollytelling 3D, Sites Imersivos (Apple / Awwwards) & Mini-Sites

Motor modular, tipado e **100% comercializável (stack MIT/ISC)** para criar, padronizar e vender **Landing Pages com Scrollytelling 3D (estilo Apple / Awwwards)** e **Mini-Sites 3D interativos**.

## Stack 100% MIT / Comercial Livre

- **3D WebGL em Tempo Real**: `Three.js` + `@react-three/fiber` (v9) + `@react-three/drei` (v10) com materiais físicos PBR (`clearcoat`, `iridescence`, vidro refrativo), estúdio HDRI procedural (`Lightformer` sem arquivos externos) e suporte plug-and-play para modelos `.GLB`/`.GLTF` (Blender/Spline).
- **Scroll Inercial Awwwards**: `Lenis` (`lenis`, MIT) sincronizado com `requestAnimationFrame` e respeito automático a `prefers-reduced-motion` e modais `<dialog>`.
- **Palco Scrollytelling 3D de 4 Atos (`440vh` sticky)**:
  1. **Ato 01 · Abertura Monumental** — câmera baixa/central + tipografia cinética mascarada.
  2. **Ato 02 · Órbita 360°** — câmera desliza para enquadrar o objeto 3D à esquerda enquanto a narrativa entra à direita.
  3. **Ato 03 · Exploded View (Assinatura Apple)** — as camadas 3D se separam fisicamente no espaço conforme o scroll avança.
  4. **Ato 04 · Reconstrução & Conversão** — a peça se reagrupa e entrega o visitante direto para a oferta, planos, FAQ `<details>` e modal `<dialog>` + WhatsApp.
- **3 Padrões Comerciais Incluídos** (troque ao vivo na barra inferior ou via `?preset=<slug>`):
  1. `aura-studio` — **3D Apple · Dark** (`spatial-monolith` em titânio escuro + vidro refrativo + núcleo lime).
  2. `lumiere-atelier` — **3D Editorial · Light** (`botanical-prism` em cristal facetado + ouro champagne).
  3. `rafael-minisite` — **Mini-Site 3D** (`architect-cube` interativo ao cursor + links de alta conversão e cases).

## Como usar localmente

```powershell
npm install
npm run dev
```

## Criar uma nova página para cliente

```powershell
node scripts/create-page.mjs --name="Clinica Solaris" --base=lumiere-atelier --niche="Odontologia"
```

### Usar um modelo 3D real do cliente (`.glb`)
1. Coloque o arquivo otimizado em `public/models/produto.glb`.
2. No arquivo do cliente (`src/presets/<slug>.ts`), adicione dentro de `immersive3D`:
   ```ts
   modelUrl: './models/produto.glb',
   ```
Toda a coreografia de câmera nos 4 atos, iluminação de estúdio e scroll inercial passa a rodar automaticamente sobre o produto 3D do cliente.

## Deploy no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` já faz build e deploy automáticos a cada `push` na `main`.
- **Site ao vivo:** https://ariza25.github.io/motionforge-pages/
- Para publicar um único cliente sem a barra inferior, rode **Actions → Deploy to GitHub Pages → Run workflow** informando `preset` e `show_studio_bar: false` (ou gere `dist/` localmente com `$env:VITE_DEFAULT_PRESET="<slug>"; $env:VITE_SHOW_STUDIO_BAR="false"; npm run build`).
