import { afterEach, describe, expect, it } from 'vitest';
import middleware from '../middleware';

const env = process.env as Record<string, string | undefined>;
const base = 'https://sofiar.com.br';

afterEach(() => {
  delete env.OS_PASSWORD;
  delete env.OS_SESSION_SECRET;
});

const login = (password: string) =>
  middleware(new Request(`${base}/os/entrar`, { method: 'POST', body: new URLSearchParams({ password }) }));

describe('middleware de proteção da rota /os', () => {
  it('libera o acesso quando OS_PASSWORD não está configurada (documentado)', async () => {
    const res = await middleware(new Request(`${base}/os`));
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('exige senha quando configurada', async () => {
    env.OS_PASSWORD = 'senha-forte-123';
    const res = await middleware(new Request(`${base}/os`));
    expect(res.status).toBe(401);
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(await res.text()).toContain('name="password"');
  });

  it('rejeita senha incorreta', async () => {
    env.OS_PASSWORD = 'senha-forte-123';
    const res = await login('errada');
    expect(res.status).toBe(401);
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('cria sessão assinada com a senha correta e a aceita depois', async () => {
    env.OS_PASSWORD = 'senha-forte-123';
    env.OS_SESSION_SECRET = 'segredo-de-sessao-bem-longo-e-aleatorio-0123456789';
    const res = await login('senha-forte-123');
    expect(res.status).toBe(303);
    const cookie = res.headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');

    const value = cookie.split(';')[0];
    const ok = await middleware(new Request(`${base}/os`, { headers: { cookie: value } }));
    expect(ok.headers.get('x-middleware-next')).toBe('1');
  });

  it('recusa cookie adulterado', async () => {
    env.OS_PASSWORD = 'senha-forte-123';
    const exp = Date.now() + 3600_000;
    const res = await middleware(new Request(`${base}/os`, { headers: { cookie: `sofiar_os_session=${exp}.assinaturafalsa` } }));
    expect(res.status).toBe(401);
  });

  it('encerra a sessão em /os/sair', async () => {
    env.OS_PASSWORD = 'senha-forte-123';
    const res = await middleware(new Request(`${base}/os/sair`));
    expect(res.status).toBe(303);
    expect(res.headers.get('set-cookie')).toContain('Max-Age=0');
  });
});
