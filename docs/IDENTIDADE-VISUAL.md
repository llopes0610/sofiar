# Identidade visual — Sofiar Refrigeração

![Logo principal](../public/brand/logo-principal.png)

## Conceito

O símbolo une três ideias em traços simples, com terminações arredondadas:

1. **Telhado** (azul-marinho) — abrigo, confiança, residências e empresas atendidas.
2. **Floco de neve** (azul institucional) — climatização e conforto térmico.
3. **Duas linhas de fluxo de ar** (azul-claro e azul institucional) — movimento do ar, tecnologia e bem-estar.

A identidade parte da referência enviada (casa + floco + ondas), mas foi redesenhada do zero: geometria limpa, sem sombras, sem 3D e sem degradês, para funcionar de 16 px (favicon) a fachadas e uniformes bordados.

## Arquivos (`public/brand/`)

Todos os SVG têm o texto **convertido em curvas** — abrem iguais em qualquer computador, gráfica ou bordadeira, sem precisar da fonte instalada.

| Variação | Arquivo | Uso recomendado |
| --- | --- | --- |
| Logo principal (vertical, com slogan) | `logo-principal.svg` / `.png` | Cartões de visita, materiais impressos, perfil |
| Logo principal para fundo escuro | `logo-principal-dark.svg` / `.png` | Uniformes escuros, banners azul-marinho |
| Logo horizontal | `logo-horizontal.svg` / `.png` | Cabeçalho do site, ordens de serviço, documentos |
| Logo horizontal para fundo escuro | `logo-horizontal-dark.svg`, `logo-horizontal-dark-transparent.svg` | Rodapés, adesivos de veículos, apresentações |
| Logo monocromática | `logo-mono.svg`, `logo-mono-horizontal.svg` | Carimbo, bordado em uma cor, impressão P&B |
| Logo monocromática branca | `logo-mono-white.svg` | Aplicação sobre fotos ou cores fortes |
| Símbolo isolado | `symbol.svg`, `symbol-dark.svg`, `symbol-mono.svg`, `symbol-mono-white.svg`, `symbol.png` | Foto de perfil, boné, bolso da camisa, ícone de app |
| Favicon | `favicon.svg`, `/favicon.svg`, `/favicon-32.png`, `/apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Navegador, atalho no celular |
| Imagem de compartilhamento | `/images/og-sofiar.png` (1200×630) | WhatsApp, Facebook, LinkedIn, X |

Para regerar após alterar a geometria (`src/assets/brand/mark.ts`): `npm run brand:assets`.

## Paleta

| Cor | Hex | Uso |
| --- | --- | --- |
| Azul-marinho | `#071B33` | Fundos institucionais, textos de destaque, telhado do símbolo |
| Azul institucional | `#0077CC` | Cor principal da marca, links, ícones, botões secundários |
| Azul-claro | `#00B8F0` | Destaques sobre fundo escuro, fluxo de ar |
| Branco | `#FFFFFF` | Fundos e textos sobre azul |
| Cinza-claro | `#F1F5F9` | Fundos de seções alternadas |
| Cinza de texto | `#475569` | Textos corridos |
| Verde WhatsApp | `#25D366` | **Exclusivo** para ações de WhatsApp |

## Tipografia

**Manrope** (variável, auto-hospedada via `@fontsource-variable/manrope`, sem dependência do Google Fonts).

- Títulos: ExtraBold (800), espaçamento levemente negativo.
- “REFRIGERAÇÃO” na logo: Bold (700), caixa alta, espaçamento amplo.
- Textos: Regular/Medium, entrelinha confortável.

## Regras de uso

- Mantenha uma área de respiro ao redor da logo equivalente à altura do floco de neve.
- Tamanho mínimo: símbolo com 16 px (digital) / 8 mm (impresso); logo horizontal com 100 px / 30 mm de largura.
- Não distorça, não aplique sombras, contornos ou degradês, não troque as cores fora das variações previstas.
- Sobre fotos, use a versão monocromática branca ou aplique a logo sobre uma faixa azul-marinho.
