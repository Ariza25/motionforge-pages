# VÉRTICE MOBILE — Landing Page Scrollytelling 3D (Apple / Awwwards Style) para Loja de Celulares

Landing page imersiva de alta conversão construída em **React 19 + TypeScript + Tailwind CSS v4 + Three.js (`@react-three/fiber` & `@react-three/drei`) + Motion + Lenis** — stack **100% MIT/ISC** pronta para comercializar para lojas de smartphones, revendas Apple/Samsung e showrooms mobile.

## Experiência Scrollytelling 3D + Conversão

- **Smartphone 3D PBR em Tempo Real** ([Smartphone3D.tsx](src/components/three/Smartphone3D.tsx)):
  - Corpo em titânio escovado grau 5 (`RoundedBox` + botões laterais físicos + porta USB-C)
  - Tela OLED iluminada em alta definição com Dynamic Island, relógio e reflexos de estúdio
  - Módulo traseiro Pro com 3 lentes ópticas de safira, Flash True-Tone e sensor LiDAR
  - **Seletor de cores de titânio ao vivo** (Titânio Deserto, Preto, Natural e Azul) com transição suave direto no modelo 3D
  - **Vista Explodida (Exploded View) no Ato 03**: tela Ceramic Shield, chassi de titânio, processador 3nm Pro, bobina MagSafe em cobre, tampa traseira fosca e lentes se separam fisicamente no espaço conforme o usuário rola a página
  - Suporte plug-and-play para substituir por qualquer modelo `.GLB` via `immersive3D.modelUrl`
- **Palco Full-Bleed 3D sem sobreposição** ([ScrollytellingStage.tsx](src/components/three/ScrollytellingStage.tsx)):
  - Canvas WebGL 100vw × 100dvh infinito (sem caixas cercando o celular), com o smartphone deslizando suavemente para o lado oposto ao texto a cada ato (`Direita → Esquerda 180° → Direita Exploded → Esquerda Fechamento`)
  - Transição exclusiva por ato (`AnimatePresence mode="wait"` — zero textos encavalados) e barra flutuante única na base (`01–04` · cores de titânio · botão `Exploded`)
- **Simulador Instantâneo de Trade-In** ([TradeInCalculator.tsx](src/components/sections/TradeInCalculator.tsx)):
  - Calcula na hora o crédito estimado do celular usado, diferença no Pix e parcelas em 12x, enviando o resumo direto para o modal/WhatsApp
- **Vitrine Comercial Interativa** ([CatalogSection.tsx](src/components/sections/CatalogSection.tsx)):
  - Alternância animada entre **Lacrados · Novo** e **Seminovos Certificados**
  - Miniatura visual reativa à cor escolhida e recálculo automático do preço ao trocar capacidade (`128GB / 256GB / 512GB / 1TB`)
- **Modal Nativo `<dialog>` com Simulação de Trade-In** ([LeadModal.tsx](src/components/ui/LeadModal.tsx)):
  - Pré-preenche o aparelho, cor ou capacidade escolhida + campo opcional de celular usado na troca, gerando a mensagem pronta para o WhatsApp da loja.

## Nichos 3D publicados ao vivo

- **Alta Relojoaria Suíça (`MAISON KRONOS` — padrão):** https://ariza25.github.io/motionforge-pages/
- **Loja de Celulares Flagship (`VÉRTICE MOBILE`):** https://ariza25.github.io/motionforge-pages/?preset=vertice-mobile
- **Rodar localmente:**
  ```powershell
  npm install
  npm run dev
  ```
- **Personalizar para outra loja cliente:** edite `src/presets/verticeMobile.ts` (ou gere uma cópia com `node scripts/create-page.mjs --name="Nome da Loja" --base=vertice-mobile`).
