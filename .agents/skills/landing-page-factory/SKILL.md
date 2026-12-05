---
name: landing-page-factory
description: >-
  Cria novas Landing Pages e Mini-Sites comerciais com motion design no motor MotionForge Pages.
  Ative quando o usuário pedir para criar uma nova página, mini-site, template de nicho ou
  personalizar visual/copy/animações para um cliente específico neste repositório.
---

# Landing Page Factory (MotionForge Pages)

Este workspace é uma fábrica modular e comercializável (100% MIT/ISC) de **Landing Pages** e **Mini-Sites** com motion design.

## 1. Fluxo Obrigatório para Criar uma Nova Página de Cliente

1. **Escolher o arquétipo visual (`base`) e o ritmo de motion (`motionPreset`)**:
   - **SaaS / Agência / Tecnologia / Infoproduto Premium** → `aura-studio` (`layoutMode: 'landing'`, `motionPreset: 'kinetic'`, `typography: 'sans-tech'`)
   - **Clínica / Arquitetura / Advocacia / Consultoria High-Ticket** → `lumiere-atelier` (`layoutMode: 'landing'`, `motionPreset: 'editorial'`, `typography: 'editorial-serif'`)
   - **Profissional Liberal / Link-in-Bio de Conversão / Portfólio Compacto** → `rafael-minisite` (`layoutMode: 'minisite'`, `motionPreset: 'snappy'`, `typography: 'geometric-bold'`)

2. **Gerar o arquivo de preset via CLI**:
   ```powershell
   node scripts/create-page.mjs --name="Nome da Marca" --base=aura-studio --niche="Nicho"
   ```

3. **Personalizar identidade e copy no arquivo `src/presets/<slug>.ts`**:
   - Definir uma paleta de alto contraste (evitar roxo/azul genérico de "AI slop"; garantir contraste WCAG AA entre `--mf-accent` e `--mf-accent-text`).
   - Escrever headline específica para dor + transformação real do nicho, escolhendo 1 `highlightWord` exata presente na `headline`.
   - Adaptar `metrics`, `bento`, `process`, `pricing`, `testimonials`, `faq`, `modal` e `brand.whatsappNumber`.

4. **Diretrizes de Motion & Padrões Web Modernos**:
   - Nunca animar `width`, `height`, `top` ou `left` em massa; priorizar `transform` e `opacity`.
   - Manter compatibilidade com `prefers-reduced-motion` (`MotionConfig reducedMotion="user"` + CSS `@media (prefers-reduced-motion: no-preference)`).
   - Preservar `<details>`/`<summary>` nativos no FAQ e `<dialog>` nativo no modal de conversão.

5. **Build Comercial de Entrega para Cliente**:
   Antes de entregar `dist/` ou subir na Vercel/Netlify/Cloudflare Pages, gerar o build exclusivo sem o seletor de estúdio:
   ```powershell
   $env:VITE_DEFAULT_PRESET="<slug-do-cliente>"; $env:VITE_SHOW_STUDIO_BAR="false"; npm run build
   ```
   Confirmar que `npm run typecheck` e `npm run build` concluem com código 0.
