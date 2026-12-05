# MotionForge Pages — Engine de Landing Pages & Mini-Sites com Motion Design

Motor modular, tipado e **100% comercializável (stack MIT/ISC)** para criar, padronizar e vender Landing Pages e Mini-Sites profissionais com motion design de alta performance.

## O que vem pronto

- **3 Padrões Comerciais Incluídos** (trocáveis ao vivo na barra inferior ou via `?preset=<slug>`):
  1. `aura-studio` — **Landing Page Dark SaaS / Agência** (motion cinético, tipografia Syne + Jakarta, Bento Grid interativo, planos com toggle spring).
  2. `lumiere-atelier` — **Landing Page Light Editorial** (clínicas, advocacia, estética e serviços high-ticket, serifa editorial Cormorant Garamond, ritmo suave).
  3. `rafael-minisite` — **Mini-Site Profissional** (alternativa premium ao Linktree com cartão de identidade animado, ações de conversão direta, cases e FAQ).
- **Motor de Motion Design Moderno**:
  - `Motion` (`motion/react`, MIT): física de molas, `SplitTextReveal` mascarado, botões magnéticos, contadores numéricos animados e grids coreografados.
  - **CSS Scroll-Driven Animations nativo** (`animation-timeline: scroll()` e `view()`) com fallback automático em JS.
  - **FAQ nativo `<details>`** com animação fluida via `::details-content` e `interpolate-size`.
  - **Modal nativo `<dialog>`** com `showModal()`, `closedby="any"` (+ fallback) e transições top-layer `@starting-style`.
  - Acessibilidade completa (`prefers-reduced-motion`, contraste WCAG, foco visível).
- **Gerador CLI** (`npm run new:page`) para criar novas páginas de clientes em segundos.
- **Skill de Agente integrada** em `.agents/skills/landing-page-factory/SKILL.md`.

## Como usar

```powershell
# 1. Instalar dependências
npm install

# 2. Rodar em modo estúdio (com seletor de padrões)
npm run dev
```

## Criar uma nova página para cliente

```powershell
node scripts/create-page.mjs --name="Clinica Solaris" --base=lumiere-atelier --niche="Odontologia"
# ou via argumentos posicionais com npm:
npm run new:page "Clinica Solaris" lumiere-atelier "Odontologia"
```

Isso cria `src/presets/clinicaSolaris.ts` e registra automaticamente em `src/presets/index.ts`.

## Deploy automático no GitHub Pages

O projeto já está configurado com `base: './'` no `vite.config.ts`, `public/.nojekyll` e workflow pronto em `.github/workflows/deploy-pages.yml`.

1. Crie um repositório no GitHub e envie este projeto para a branch `main`:
   ```powershell
   git init
   git add .
   git commit -m "feat: motionforge landing page engine"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
   git push -u origin main
   ```
2. No repositório do GitHub, acesse **Settings → Pages → Build and deployment → Source** e escolha **GitHub Actions**.
3. O deploy acontece automaticamente a cada `push` na `main` (ou manualmente na aba **Actions → Deploy to GitHub Pages → Run workflow**, onde você pode escolher o `preset` e ocultar a barra de estúdio com `show_studio_bar: false`).
4. Para usar domínio próprio do cliente, basta configurar em **Settings → Pages → Custom domain**.

## Exportar build comercial exclusivo do cliente

Para gerar a pasta `dist/` pronta para deploy gratuito (GitHub Pages, Cloudflare Pages, Netlify ou Vercel) **sem a barra de troca de presets**:

```powershell
$env:VITE_DEFAULT_PRESET="aura-studio"
$env:VITE_SHOW_STUDIO_BAR="false"
npm run build
```

## Licença Comercial

Este projeto utiliza exclusivamente pacotes de licença permissiva comercial (React, Vite, Tailwind CSS, Motion — MIT; Lucide — ISC; TypeScript — Apache-2.0). Você pode vender projetos sob medida, cobrar manutenção mensal ou entregar o código-fonte ao cliente sem pagar royalties.
