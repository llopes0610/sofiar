import { PageMeta } from '@/components/seo/PageMeta';
import { pages } from '@/config/seo';
import { company } from '@/config/company';
import { analyticsConfig } from '@/config/analytics';

export default function Privacy() {
  return (
    <>
      <PageMeta meta={pages.privacy} />
      <section className="bg-navy pb-14 pt-[120px] text-white lg:pt-[150px]">
        <div className="container">
          <p className="eyebrow eyebrow-light">Transparência</p>
          <h1 className="mt-4 text-[2.4rem] font-extrabold tracking-[-0.035em] sm:text-display">Política de privacidade</h1>
          <p className="mt-4 text-slate-400">Última atualização: novembro de 2026</p>
        </div>
      </section>
      <section className="py-16 sm:py-20">
        <div className="container">
          <div className="prose-sofiar max-w-3xl">
            <p>
              Esta política explica como a {company.name} trata as informações de quem visita o site {company.siteUrl.replace('https://', '')} e
              entra em contato com a empresa, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
            </p>

            <h2>1. Informações coletadas pelo site</h2>
            <p>
              Este site não possui formulários de cadastro e não armazena dados pessoais dos visitantes em banco de dados. A navegação
              pode gerar registros técnicos mínimos no provedor de hospedagem (como endereço IP e data de acesso), utilizados para
              segurança e funcionamento do serviço.
            </p>

            <h2>2. Contato pelo WhatsApp</h2>
            <p>
              Ao clicar nos botões de contato, você é direcionado ao WhatsApp com uma mensagem pré-preenchida, que pode ser editada antes
              do envio. As informações que você compartilhar na conversa (como nome, endereço e detalhes do equipamento) serão usadas
              exclusivamente para responder à sua solicitação, elaborar orçamentos e prestar o serviço contratado. O WhatsApp possui
              política de privacidade própria.
            </p>

            <h2>3. Cookies e ferramentas de análise</h2>
            {analyticsConfig.enabled ? (
              <p>
                Utilizamos o Google Analytics e/ou Google Ads para entender, de forma agregada, como o site é utilizado e medir o
                desempenho de campanhas. Esses serviços podem utilizar cookies. Nenhum dado pessoal informado em conversas é enviado a
                essas ferramentas.
              </p>
            ) : (
              <p>
                Atualmente, este site não utiliza cookies de rastreamento nem ferramentas de análise de terceiros. Caso isso mude, esta
                política será atualizada antes da ativação.
              </p>
            )}

            <h2>4. Documentos de atendimento</h2>
            <p>
              Quando um serviço é realizado, a ordem de serviço pode ser gerada pela equipe técnica e enviada ao cliente. Esses documentos
              são produzidos localmente no dispositivo do técnico, sem armazenamento em servidores do site.
            </p>

            <h2>5. Compartilhamento</h2>
            <p>A {company.name} não vende nem compartilha seus dados pessoais com terceiros para fins de marketing.</p>

            <h2>6. Seus direitos</h2>
            <p>
              Você pode solicitar, a qualquer momento, a confirmação, o acesso, a correção ou a exclusão dos seus dados pessoais que
              estejam em posse da empresa, bem como esclarecimentos sobre o seu tratamento.
            </p>

            <h2>7. Contato</h2>
            <p>
              Para assuntos relacionados à privacidade, fale com a {company.name} pelo WhatsApp {company.whatsapp.display}
              {company.email ? ` ou pelo e-mail ${company.email}` : ''}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
