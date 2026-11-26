# Arquitetura, decisões e limitações

## Visão geral

```
sofiar.com.br  (Vercel, estático + middleware na borda)
├── /                       HTML pré-renderizado → hidratado pelo React
├── /servicos/instalacao    HTML pré-renderizado
├── /servicos/manutencao    HTML pré-renderizado
├── /servicos/higienizacao  HTML pré-renderizado
├── /privacidade            HTML pré-renderizado
├── /404.html               página de erro pré-renderizada
└── /os                     shell noindex → ferramenta de OS (somente cliente, chunk separado)
                            └─ middleware.ts (opcional): senha validada no servidor
```

Não há banco de dados, backend de clientes, Firebase, Supabase ou APIs pagas.

## Decisões

### Pré-renderização estática (SSG) mantendo React + Vite + Tailwind 3
Em vez de migrar para outro framework, o build gera um bundle SSR (`src/entry-server.tsx`) e o script `scripts/prerender.mjs` grava o HTML final de cada rota pública com metadados e JSON-LD. No navegador, `main.tsx` usa `hydrateRoot`. Resultado: o conteúdo de SEO está no HTML inicial, sem depender de renderização no cliente, e o projeto continua sendo um app Vite comum.

As páginas são gravadas como arquivos planos (`servicos/instalacao.html`) e servidas sem extensão pela opção `cleanUrls` da Vercel.

### Code splitting
- Páginas públicas: bundle principal (necessário para hidratar sem divergências).
- Animações (`framer-motion` `domAnimation`): carregadas sob demanda via `LazyMotion`.
- Ferramenta de OS: `React.lazy` → chunk próprio. O gerador de PDF (jsPDF) é outro chunk, pré-carregado ~1 s após abrir `/os`. Os módulos opcionais do jsPDF (`html2canvas`, `dompurify`, `canvg`) não são usados e nunca são baixados.

### Configuração centralizada
`src/config/company.ts` concentra dados comerciais; campos opcionais (`null`/listas vazias) não são exibidos. Seções de portfólio e avaliações retornam `null` enquanto não houver conteúdo real/verificado.

### Dinheiro em centavos
Todos os valores da OS são inteiros em centavos. Quantidades aceitam 2 casas decimais e são convertidas para centésimos antes da multiplicação; descontos percentuais usam pontos-base (10,5% = 1050). Testes em `money.test.ts`.

### PDF
jsPDF com fontes padrão (Helvetica/WinAnsi): suporta todos os acentos do português. Caracteres fora dessa codificação (emojis, setas) são normalizados por `pdfSafe()`. Cabeçalho e rodapé são redesenhados a cada página; tabelas repetem o cabeçalho; títulos de seção reservam espaço para não ficarem órfãos. O logotipo usa a versão PNG (`/brand/logo-horizontal.png`) para evitar problemas de SVG em canvas no iOS.

### Compartilhamento
1. `navigator.canShare({ files })` verdadeiro → `navigator.share()` com o PDF (menu nativo; o técnico escolhe o WhatsApp).
2. Caso contrário → baixa o PDF e abre `wa.me/<telefone do cliente>?text=...` com a mensagem; o técnico anexa o arquivo manualmente. Não há simulação de envio de anexo por link.

### Segurança da rota /os
- Fora do menu e do sitemap; `noindex, nofollow` via meta e `X-Robots-Tag`; `Cache-Control: no-store`; sem analytics.
- Proteção opcional por senha compartilhada em `middleware.ts` (Vercel Routing Middleware): HMAC-SHA256 via Web Crypto, comparação em tempo constante, cookie `HttpOnly; Secure; SameSite=Strict; Path=/os`, atraso de 800 ms em senha incorreta.
- Cabeçalhos globais: CSP restritiva (`script-src 'self'`), HSTS, `nosniff`, `X-Frame-Options`, `Permissions-Policy`.

### Privacidade
Dados da OS ficam apenas na memória da página. O rascunho (opcional e automático) usa `sessionStorage` e exclui CPF/CNPJ, fotos e assinaturas. O JSON exportado contém tudo e o usuário é avisado disso.

## Limitações conhecidas

- **Sem histórico centralizado**: não há lista de OS emitidas, busca ou sincronização entre aparelhos. Guarde o PDF (e, se quiser editar depois, o JSON).
- **Numeração não sequencial**: o número usa data + parte aleatória para evitar colisões entre aparelhos sem um servidor; não é um contador 1, 2, 3...
- **Senha única compartilhada**: não há usuários individuais nem registro de quem emitiu cada OS. Para isso seria necessário um provedor de identidade ou banco de dados.
- **Proteção por força bruta limitada**: o middleware atrasa tentativas erradas, mas não mantém contagem (não há armazenamento). Use uma senha longa. A Vercel Firewall pode adicionar rate limiting, se necessário.
- **Assinatura em tela** não tem validade de assinatura digital certificada (ICP-Brasil).
- **PDF não é documento fiscal**; não há emissão de NF-e/NFS-e.
- **Compartilhamento de arquivos** depende do navegador: funciona em Android (Chrome) e iOS (Safari) recentes; em desktops normalmente cai no fallback de download + WhatsApp.
- **Fotografias do site**: não havia fotos reais disponíveis. O hero usa uma ilustração vetorial original; basta preencher `company.heroImage` com uma foto real. Portfólio e avaliações estão prontos e ocultos até haver conteúdo real.
- **Logotipos de fabricantes**: as marcas atendidas são apresentadas de forma tipográfica (sem logotipos registrados), com aviso de que a empresa não é assistência autorizada.

## Evolução sugerida (quando fizer sentido)

- Banco de dados leve (ex.: Postgres gerenciado) para histórico de OS, numeração sequencial e busca por cliente.
- Login individual por técnico.
- Upload opcional do PDF para armazenamento privado com link de download para o cliente.
- Páginas locais por cidade **após** a confirmação da cobertura (sem conteúdo duplicado).

## Validação realizada

Executado durante o desenvolvimento (25/11/2026), em Windows 11 com Node 24:

| Verificação | Resultado |
| --- | --- |
| `npm install` / `npm audit` | Concluído / 0 vulnerabilidades |
| `npm run typecheck` | Sem erros |
| `npm run build` (cliente + SSR + pré-render) | Concluído; 6 páginas + shell `/os` |
| `npm test` | 47 testes passando |
| HTML pré-renderizado | 1 `<h1>` por página, title/description/canonical/OG/JSON-LD presentes; `/os` com `noindex` e fora do sitemap |
| Navegação e hidratação (navegador embutido, build de produção) | Home, serviços e privacidade sem erros de hidratação no console |
| Responsividade | Desktop (1280 px) e mobile (375 px): sem rolagem horizontal; menu mobile e barra de conversão funcionando |
| Fluxo da OS no navegador | Validação de obrigatórios, máscaras, cálculo (2 × R$ 189,90 − 10% = R$ 341,82), fotos comprimidas, assinaturas, rascunho sem dados sensíveis, geração do PDF (101 KB com 3 fotos), diálogo de ações e pré-visualização |
| PDF multipágina | 4 páginas com 35 itens, textos longos, fotos e assinaturas (teste automatizado + inspeção visual) |
| Middleware `/os` | Testado com testes automatizados (Request/Response padrão). **Não testado em deploy real na Vercel.** |
| Lighthouse 12 (mobile, build local via `vite preview`) | `/`: desempenho 98, acessibilidade 100, boas práticas 100, SEO 100 (LCP 2,0 s, TBT 70 ms, CLS 0) · `/servicos/instalacao`: 99/100/100/100 · `/privacidade`: 99/100/100/100 |

Os números do Lighthouse foram medidos localmente; em produção podem variar conforme a rede e o CDN (tendem a ser iguais ou melhores com HTTP/2 e cache da Vercel).

**Ainda não validado (requer ambiente real):** compartilhamento nativo de arquivo em Android/iOS, impressão em impressora física, comportamento do middleware na Vercel em produção e indexação pelo Google.
