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
- **Palco Split-Stage 3D sem sobreposição** ([ScrollytellingStage.tsx](src/components/three/ScrollytellingStage.tsx)):
  - Coluna esquerda com narrativa sequencial de 4 atos (`AnimatePresence mode="wait"` — zero sobreposição entre textos) e abas clicáveis por ato
  - Coluna direita com pedestal 3D dedicado, controles rápidos (`Tela · Câmeras · Exploded`), callouts de hardware no Exploded View e seletor de cores de titânio ao vivo
- **Simulador Instantâneo de Trade-In** ([TradeInCalculator.tsx](src/components/sections/TradeInCalculator.tsx)):
  - Calcula na hora o crédito estimado do celular usado, diferença no Pix e parcelas em 12x, enviando o resumo direto para o modal/WhatsApp
- **Vitrine Comercial Interativa** ([CatalogSection.tsx](src/components/sections/CatalogSection.tsx)):
  - Alternância animada entre **Lacrados · Novo** e **Seminovos Certificados**
  - Miniatura visual reativa à cor escolhida e recálculo automático do preço ao trocar capacidade (`128GB / 256GB / 512GB / 1TB`)
- **Modal Nativo `<dialog>` com Simulação de Trade-In** ([LeadModal.tsx](src/components/ui/LeadModal.tsx)):
  - Pré-preenche o aparelho, cor ou capacidade escolhida + campo opcional de celular usado na troca, gerando a mensagem pronta para o WhatsApp da loja.

## Deploy ao vivo

- **GitHub Pages:** https://ariza25.github.io/motionforge-pages/
- **Rodar localmente:**
  ```powershell
  npm install
  npm run dev
  ```
- **Personalizar para outra loja cliente:** edite `src/presets/verticeMobile.ts` (ou gere uma cópia com `node scripts/create-page.mjs --name="Nome da Loja" --base=vertice-mobile`).
