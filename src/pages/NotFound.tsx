import { Link } from 'react-router-dom';
import { PageMeta } from '@/components/seo/PageMeta';
import { pages } from '@/config/seo';
import { LogoSymbol } from '@/components/brand/Logo';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';

export default function NotFound() {
  return (
    <>
      <PageMeta meta={pages.notFound} />
      <section className="flex min-h-[80vh] items-center bg-navy pb-20 pt-[120px] text-white">
        <div className="container text-center">
          <LogoSymbol tone="dark" className="mx-auto h-16 w-16" />
          <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-sky">Erro 404</p>
          <h1 className="mt-3 text-[2.25rem] font-extrabold tracking-tight sm:text-display-sm">Página não encontrada</h1>
          <p className="mx-auto mt-4 max-w-md text-slate-300">O endereço acessado não existe ou foi alterado.</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/" className="btn btn-ghost-light">
              Voltar ao início
            </Link>
            <WhatsAppLink context="orcamento-geral" placement="pagina-404">
              Falar no WhatsApp
            </WhatsAppLink>
          </div>
        </div>
      </section>
    </>
  );
}
