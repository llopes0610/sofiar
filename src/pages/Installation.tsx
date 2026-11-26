import { ServicePageTemplate } from '@/components/sections/ServicePageTemplate';
import { pages } from '@/config/seo';

const faq = [
  {
    question: 'Quanto custa a instalação de ar-condicionado em Praia Grande?',
    answer:
      'O valor depende da capacidade do equipamento, da distância entre as unidades interna e externa, da infraestrutura elétrica e das condições de acesso ao local. Envie essas informações pelo WhatsApp para receber orientações e um orçamento.',
  },
  {
    question: 'Quantos BTUs eu preciso para o meu ambiente?',
    answer:
      'A capacidade ideal considera o tamanho do ambiente, a incidência de sol, a quantidade de pessoas e de equipamentos que geram calor. Uma avaliação evita aparelhos subdimensionados, que não climatizam bem, ou superdimensionados, que custam mais do que o necessário.',
  },
  {
    question: 'Vocês fazem instalação em apartamentos e condomínios?',
    answer:
      'Sim. Em condomínios, é importante verificar previamente as regras sobre a posição da unidade externa e a passagem da tubulação. Podemos orientar você sobre os pontos a observar.',
  },
  {
    question: 'Preciso preparar alguma coisa antes da instalação?',
    answer:
      'Ter o equipamento no local, definir com antecedência os ambientes e, se possível, informar se já existe ponto elétrico e infraestrutura de tubulação ajuda a agilizar o atendimento.',
  },
];

export default function Installation() {
  return (
    <ServicePageTemplate
      meta={pages.installation}
      current="/servicos/instalacao"
      breadcrumb="Instalação"
      eyebrow="Instalação de ar-condicionado"
      title="Instalação de ar-condicionado em Praia Grande"
      intro="Uma instalação bem feita é o primeiro passo para que o seu ar-condicionado funcione com eficiência por muito tempo. Instalamos equipamentos em residências e empresas, respeitando as características do ambiente e as recomendações técnicas."
      context="instalacao"
      ctaLabel="Orçamento de instalação"
      highlights={[
        'Avaliação do ambiente antes da instalação',
        'Posicionamento adequado das unidades',
        'Atenção às recomendações do fabricante',
        'Testes de funcionamento ao final',
        'Residências, comércios e condomínios',
      ]}
      faq={faq}
    >
      <h2>Por que a instalação faz tanta diferença</h2>
      <p>
        Grande parte dos problemas de rendimento, ruído e vazamento de água em aparelhos de ar-condicionado tem origem em uma
        instalação inadequada. A posição das unidades, a inclinação do dreno, o trajeto da tubulação e a infraestrutura elétrica
        influenciam diretamente no desempenho, no consumo de energia e na vida útil do equipamento.
      </p>
      <p>
        Por isso, cada instalação da Sofiar Refrigeração começa pela análise do ambiente: tamanho, incidência de sol, uso diário e
        local disponível para a unidade externa.
      </p>

      <h2>Como funciona o atendimento</h2>
      <ul>
        <li>
          <strong>Contato inicial:</strong> você informa o modelo, a capacidade do aparelho e o local da instalação pelo WhatsApp.
        </li>
        <li>
          <strong>Avaliação:</strong> verificamos as condições do ambiente e definimos o melhor posicionamento das unidades.
        </li>
        <li>
          <strong>Instalação:</strong> execução do serviço seguindo as orientações técnicas do fabricante do equipamento.
        </li>
        <li>
          <strong>Testes e orientações:</strong> conferimos o funcionamento e explicamos os cuidados básicos de uso.
        </li>
      </ul>

      <h2>O que considerar antes de instalar</h2>
      <ul>
        <li>Capacidade (BTUs) adequada ao tamanho e ao uso do ambiente.</li>
        <li>Infraestrutura elétrica compatível com o equipamento.</li>
        <li>Local ventilado e seguro para a unidade externa.</li>
        <li>Trajeto da tubulação e escoamento correto do dreno.</li>
        <li>Acesso facilitado para futuras manutenções e higienizações.</li>
      </ul>

      <h2>Instalação residencial e comercial</h2>
      <p>
        Atendemos quartos, salas, lojas, escritórios, pousadas e áreas de condomínios em Praia Grande e região. Em ambientes
        comerciais, planejamos o atendimento para reduzir o impacto na rotina do seu negócio.
      </p>
    </ServicePageTemplate>
  );
}
