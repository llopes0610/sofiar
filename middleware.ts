/**
 * Vercel Routing Middleware — proteção OPCIONAL da ferramenta interna /os.
 *
 * - Se a variável de ambiente OS_PASSWORD NÃO estiver definida, a rota fica
 *   aberta: qualquer pessoa com a URL poderá usar o gerador de OS.
 * - Se estiver definida, exige uma senha compartilhada, validada aqui no
 *   servidor (edge). A sessão é um cookie HttpOnly assinado com HMAC-SHA256.
 *
 * Nada de senha no frontend, em localStorage ou em variáveis VITE_.
 * Não há banco de dados: a sessão é verificada pela assinatura e validade.
 */

export const config = {
  matcher: ['/os', '/os/:path*'],
};

const COOKIE = 'sofiar_os_session';
const SESSION_HOURS = 12;
const enc = new TextEncoder();

declare const process: { env: Record<string, string | undefined> };

function next(): Response {
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}

function b64url(buf: ArrayBuffer): string {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

/** Comparação em tempo constante (para strings de mesmo tamanho). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(req: Request, name: string): string | null {
  const header = req.headers.get('cookie') ?? '';
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return null;
}

async function validSession(req: Request, secret: string): Promise<boolean> {
  const value = readCookie(req, COOKIE);
  if (!value) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(secret, `v1:${exp}`));
}

const baseHeaders = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
};

function loginPage(error = ''): string {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Acesso restrito | Sofiar Refrigeração</title><link rel="icon" href="/favicon.svg">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#071B33;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0F172A;padding:20px}
main{width:100%;max-width:380px;background:#fff;border-radius:24px;padding:32px}img{width:52px;height:52px}h1{font-size:20px;margin:18px 0 6px;color:#071B33}p{margin:0 0 20px;color:#475569;font-size:14px;line-height:1.5}
label{display:block;font-size:13px;font-weight:700;color:#071B33;margin-bottom:6px}input{width:100%;font-size:16px;padding:13px 14px;border:1px solid #CBD5E1;border-radius:12px}input:focus{outline:none;border-color:#0077CC;box-shadow:0 0 0 4px rgba(0,119,204,.15)}
button{margin-top:16px;width:100%;min-height:50px;border:0;border-radius:14px;background:#0077CC;color:#fff;font-weight:800;font-size:15px;cursor:pointer}.err{background:#FEF2F2;color:#B91C1C;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:600;margin-bottom:14px}</style></head>
<body><main><img src="/brand/symbol.svg" alt=""><h1>Ordem de Serviço</h1><p>Área interna da Sofiar Refrigeração. Informe a senha da equipe.</p>
${error ? `<div class="err" role="alert">${error}</div>` : ''}
<form method="post" action="/os/entrar"><label for="p">Senha</label><input id="p" name="password" type="password" autocomplete="current-password" required autofocus><button type="submit">Entrar</button></form></main></body></html>`;
}

export default async function middleware(req: Request): Promise<Response> {
  const password = process.env.OS_PASSWORD;
  if (!password) return next(); // proteção desativada (documentado no README)

  const secret = process.env.OS_SESSION_SECRET || password;
  const url = new URL(req.url);

  if (url.pathname === '/os/sair') {
    return new Response(null, {
      status: 303,
      headers: { location: '/os', 'set-cookie': `${COOKIE}=; Path=/os; HttpOnly; Secure; SameSite=Strict; Max-Age=0`, 'cache-control': 'no-store' },
    });
  }

  if (url.pathname === '/os/entrar' && req.method === 'POST') {
    const form = await req.formData().catch(() => null);
    const given = String(form?.get('password') ?? '');
    const ok = safeEqual(await hmac(secret, `pw:${given}`), await hmac(secret, `pw:${password}`));
    if (!ok) {
      await new Promise((r) => setTimeout(r, 800)); // atrasa tentativas por força bruta
      return new Response(loginPage('Senha incorreta.'), { status: 401, headers: baseHeaders });
    }
    const exp = String(Date.now() + SESSION_HOURS * 3600_000);
    const value = `${exp}.${await hmac(secret, `v1:${exp}`)}`;
    return new Response(null, {
      status: 303,
      headers: {
        location: '/os',
        'cache-control': 'no-store',
        'set-cookie': `${COOKIE}=${encodeURIComponent(value)}; Path=/os; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}`,
      },
    });
  }

  if (await validSession(req, secret)) return next();
  return new Response(loginPage(), { status: 401, headers: baseHeaders });
}
