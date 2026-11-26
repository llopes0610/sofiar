# Sofiar Refrigeração — site institucional + ferramenta de Ordem de Serviço

Presença digital da **Sofiar Refrigeração** (Praia Grande e região, SP):

- **Site público** (`/`, `/servicos/*`, `/privacidade`) — landing page comercial focada em conversão pelo WhatsApp e SEO local, pré-renderizada em HTML estático.
- **Ferramenta interna de OS** (`/os`) — preenchimento pelo celular, cálculo de valores, fotos, assinaturas, geração de PDF A4 e envio ao cliente. Tudo processado no navegador, **sem banco de dados**.

> Documentação complementar: [Arquitetura e limitações](docs/ARQUITETURA.md) · [Identidade visual](docs/IDENTIDADE-VISUAL.md)

---

## Stack

| Item | Versão | Observação |
| --- | --- | --- |
| React | 18.3 | Hidratação de páginas pré-renderizadas |
| TypeScript | 5.9 | `strict` |
| Vite | 7.3 | Build do cliente + build SSR para pré-renderização |
| Tailwind CSS | **3.4** | Não usa a v4 |
| React Router DOM | 7.18 | Mesma API de componentes (`<Routes>`, `<Link>`) |
| Framer Motion | 11 | `LazyMotion` com recursos carregados sob demanda |
| React Hook Form + Zod | 7 + 4 | Validação em tempo real |
| jsPDF + jspdf-autotable | 4.2 + 5.0 | PDF gerado localmente |
| Lucide React | 1.x | Ícones |
| Vitest | 5 | Testes automatizados |

As versões foram escolhidas para que `npm audit` retorne **0 vulnerabilidades** (versões mais antigas de jsPDF, Zod e React Router têm falhas de segurança conhecidas).

## Requisitos

- Node.js **20.19+** (recomendado 22 LTS ou 24). O script de geração da marca (`npm run brand:assets`) usa importação direta de TypeScript e requer Node **22.18+**.
- npm 10+.

## Comandos

```bash
npm install          # instala as dependências
npm run dev          # desenvolvimento em http://localhost:5173
npm run build        # typecheck + build do cliente + build SSR + pré-renderização
npm run preview      # serve a pasta dist/ em http://localhost:4173
npm test             # testes automatizados (Vitest)
npm run typecheck    # apenas checagem de tipos
npm run brand:assets # regera logos/ícones/imagem social em public/brand
```

## Estrutura

```
src/
  assets/brand/mark.ts        # geometria do símbolo (fonte única da logo)
  components/
    brand/                    # <Logo />, <LogoSymbol />, ícones sociais
    layout/                   # Header, Footer, barra de conversão, scroll
    sections/                 # seções da landing page e template de páginas de serviço
    seo/                      # renderHead (pré-render) e PageMeta (navegação SPA)
    ui/                       # WhatsAppLink, Reveal, SectionHeading, mapa de ícones
  config/
    company.ts                # ⭐ dados comerciais centralizados
    analytics.ts              # GA4/Google Ads (desativado por padrão)
    seo.ts                    # títulos, descrições, JSON-LD por página
    services.ts, faq.ts       # conteúdo de serviços, sinais, diferenciais, FAQ
  features/service-order/     # ferramenta interna de OS (chunk separado)
    components/               # seções do formulário, assinatura, diálogos
    hooks/useDraft.ts         # rascunho em sessionStorage (sem dados sensíveis)
    schemas/serviceOrder.ts   # schema Zod + listas (status, pagamentos...)
    services/                 # pdf.ts, share.ts, images.ts, json.ts
    utils/                    # money.ts (centavos), masks.ts, id.ts, factory.ts
  layouts/PublicLayout.tsx
  pages/                      # Home, Installation, Maintenance, Cleaning, Privacy, NotFound, ServiceOrder
  services/                   # whatsapp.ts, analytics.ts
  entry-server.tsx            # renderização para pré-render (SSG)
  main.tsx                    # hidratação no cliente
scripts/
  prerender.mjs               # gera HTML estático, sitemap.xml e robots.txt
  generate-brand-assets.mjs   # gera SVG/PNG da marca
middleware.ts                 # proteção opcional por senha da rota /os (Vercel)
tests/                        # testes de PDF, middleware e JSON
vercel.json                   # rotas, cabeçalhos de segurança, cache
```

## Editando informações da empresa

Tudo fica em [`src/config/company.ts`](src/config/company.ts). Informações não confirmadas ficam como `null` ou lista vazia e **não aparecem no site** até serem preenchidas:

| Campo | Efeito quando preenchido |
| --- | --- |
| `serviceAreas[].confirmed` | Santos, São Vicente e Mongaguá já estão cadastradas com `confirmed: false`. Mude para `true` após confirmar a cobertura: a cidade aparece no site, no rodapé e no JSON-LD (`areaServed`). |
| `portfolio` | Exibe a seção “Serviços realizados” (fotos/vídeos **reais**). Coloque os arquivos em `public/images/portfolio/` (preferencialmente `.webp`). |
| `testimonials` | Exibe “Avaliações” — somente itens com `verified: true`. Não publique depoimentos sem autorização. |
| `heroImage` | Troca a ilustração do topo por uma foto real do técnico (ex.: `/images/hero-tecnico.webp`, ~1200×1500). |
| `cnpj`, `address`, `openingHours`, `email`, `foundedYear` | Passam a aparecer no rodapé, na política de privacidade e/ou nos dados estruturados. |

Depois de editar: `npm run build` (ou apenas faça o push — a Vercel executa o build).

## WhatsApp e conversão

- Função reutilizável em [`src/services/whatsapp.ts`](src/services/whatsapp.ts): `buildWhatsAppLink(mensagem, telefone?)` e `whatsappLinkFor(contexto)`.
- Cada botão envia uma mensagem que identifica a origem (instalação, higienização, manutenção, orçamento geral, atendimento comercial...).
- CTAs: cabeçalho, hero, cada serviço, seção de sinais, “como funciona”, área de atendimento, FAQ, CTA final, rodapé, botão flutuante (desktop) e barra fixa (mobile). Só há um elemento flutuante por tamanho de tela.

## Analytics (GA4 / Google Ads)

Desativado por padrão — **nenhum rastreador é carregado**. Os eventos `whatsapp_click`, `service_click`, `quote_request` e `contact_click` já são disparados por `track()` em [`src/services/analytics.ts`](src/services/analytics.ts) (em desenvolvimento aparecem no console).

Para ativar: defina política/aviso de cookies adequados (LGPD), preencha `ga4MeasurementId`/`googleAdsId` em [`src/config/analytics.ts`](src/config/analytics.ts), mude `enabled` para `true` e **libere os domínios do Google no `Content-Security-Policy`** do `vercel.json` (`script-src` e `connect-src` com `https://www.googletagmanager.com https://www.google-analytics.com`). A rota `/os` nunca carrega rastreadores e os eventos nunca levam dados pessoais.

## SEO

- Cada página pública é **pré-renderizada** no build (`scripts/prerender.mjs`): o HTML inicial já contém o conteúdo, `<title>`, `description`, canonical, Open Graph, Twitter Card e JSON-LD (`HVACBusiness`, `WebSite`, `ItemList`, `FAQPage`, `Service`, `BreadcrumbList`).
- `sitemap.xml` e `robots.txt` são gerados a partir de `src/config/seo.ts`. A rota `/os` não entra no sitemap e recebe `noindex` (meta + cabeçalho `X-Robots-Tag`).
- Imagem de compartilhamento: `public/images/og-sofiar.png` (1200×630).

**Google Search Console:** após o deploy, adicione a propriedade `sofiar.com.br` (verificação por DNS na Vercel/registro.br), envie `https://sofiar.com.br/sitemap.xml` e solicite a indexação da home e das páginas de serviço. Recomenda-se também criar/atualizar o **Perfil da Empresa no Google** com a mesma área de atendimento.

## Deploy na Vercel

1. Envie o projeto para um repositório Git (GitHub/GitLab/Bitbucket).
2. Na Vercel: **Add New → Project**, importe o repositório. O `vercel.json` já define framework, comando de build (`npm run build`) e pasta de saída (`dist`).
3. (Recomendado) Em **Settings → Environment Variables**, configure a proteção da rota `/os` (ver abaixo).
4. Em **Settings → Domains**, adicione `sofiar.com.br` e `www.sofiar.com.br` e configure o DNS no registro.br conforme instruído pela Vercel.
5. Use um plano compatível com uso comercial (o plano Hobby é restrito a uso não comercial).

### Proteção da rota `/os`

A rota `/os` não aparece no menu nem no sitemap, mas **uma rota oculta não é autenticação**.

| Variável (privada, sem prefixo `VITE_`) | Uso |
| --- | --- |
| `OS_PASSWORD` | Senha compartilhada da equipe. Quando definida, `/os` exige login. |
| `OS_SESSION_SECRET` | Segredo longo e aleatório (≥ 32 caracteres) para assinar o cookie de sessão. |

O [`middleware.ts`](middleware.ts) roda no servidor (edge da Vercel): valida a senha, cria um cookie `HttpOnly; Secure; SameSite=Strict` assinado com HMAC-SHA256 (validade de 12 h) e oferece `/os/sair` para encerrar a sessão. Não há senha no frontend, em `localStorage` ou em variáveis `VITE_`.

> ⚠️ **Se `OS_PASSWORD` não for configurada, qualquer pessoa que conhecer a URL `/os` poderá usar o gerador de OS.** Nenhum dado de clientes fica exposto (não há banco de dados), mas o gerador ficará acessível.

O middleware só roda na Vercel; em `npm run dev`/`npm run preview` a rota fica aberta. Para trocar a senha, altere a variável e faça um novo deploy (sessões antigas deixam de valer se o `OS_SESSION_SECRET` também mudar).

## Ferramenta de Ordem de Serviço

Fluxo: abrir `sofiar.com.br/os` → preencher identificação, cliente, equipamentos, serviços, diagnóstico, valores, pagamento, garantia, fotos e assinaturas → **Gerar PDF** → compartilhar.

- Número automático `AAAAMMDD-LLNNNN` (ex.: `20261125-AB1234`) com parte aleatória criptográfica; editável.
- Valores calculados em **centavos inteiros** (sem erro de ponto flutuante); desconto em R$ ou %; acréscimos; valor pago e saldo.
- Fotos comprimidas no aparelho (máx. 1280 px, JPEG) — até 12 por OS; nunca enviadas a servidores.
- Assinaturas manuscritas em canvas (toque, caneta ou mouse) — **não** são assinatura digital certificada.
- PDF A4 com logo, cabeçalho e rodapé em todas as páginas, “Página X de Y”, quebras automáticas, tabelas com cabeçalho repetido e a indicação “Documento sem valor fiscal”.
- Ações após gerar: visualizar, baixar, compartilhar (Web Share API com `navigator.canShare`), mensagem no WhatsApp, imprimir, editar, duplicar e nova OS.
- **Compartilhamento:** em celulares compatíveis, “Compartilhar PDF” abre o menu nativo (escolha o WhatsApp). Onde o compartilhamento de arquivos não existe (ex.: a maioria dos desktops), “Mensagem no WhatsApp” baixa o PDF e abre a conversa do cliente com a mensagem pronta — **o arquivo precisa ser anexado manualmente**, pois links `wa.me` não enviam anexos.
- Rascunho automático em `sessionStorage` (apagado ao fechar a aba), **sem** CPF/CNPJ, fotos e assinaturas; botão para apagar.
- Exportar/importar a OS em JSON para editar depois — o arquivo pode conter dados pessoais, fotos e assinaturas.
- Depois do carregamento inicial, a geração do PDF funciona sem internet (o gerador e o logo são pré-carregados).

## Testes

`npm test` executa 47 testes automatizados:

- `src/features/service-order/utils/money.test.ts` — cálculos em centavos, descontos, acréscimos, saldo, arredondamentos.
- `src/features/service-order/utils/masks.test.ts` — máscaras, CPF/CNPJ, numeração da OS, links do WhatsApp, schema, duplicação.
- `tests/pdf.test.ts` — PDF multipágina com fotos e assinaturas, normalização de caracteres.
- `tests/middleware.test.ts` — proteção por senha, cookie assinado, cookie adulterado, logout.
- `tests/json.test.ts` — importação/exportação JSON e ausência de dados sensíveis no rascunho.

Veja em [docs/ARQUITETURA.md](docs/ARQUITETURA.md#validação-realizada) o que foi validado manualmente no navegador e o que ainda depende de teste em dispositivos reais.

## Manutenção

- **Textos de serviços / FAQ:** `src/config/services.ts`, `src/config/faq.ts` e as páginas em `src/pages/`.
- **Títulos e descrições de SEO:** `src/config/seo.ts`.
- **Cores e tipografia:** `tailwind.config.js`.
- **Logo:** edite `src/assets/brand/mark.ts` e rode `npm run brand:assets`.
- **Nova página pública:** crie em `src/pages/`, adicione a rota em `src/App.tsx`, os metadados em `src/config/seo.ts` e a entrada em `prerenderRoutes` (`src/entry-server.tsx`).
- **Dependências:** rode `npm audit` periodicamente.
