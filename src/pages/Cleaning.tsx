import { ServicePageTemplate } from '@/components/sections/ServicePageTemplate';
import { pages } from '@/config/seo';

const faq = [
  {
    question: 'Limpeza e higienização de ar-condicionado são a mesma coisa?',
    answer:
      'A limpeza simples, como lavar o filtro, pode ser feita pelo próprio usuário e ajuda no dia a dia. A higienização completa é um serviço técnico que alcança componentes internos do aparelho, como serpentina, bandeja de condensado e turbina.',
  },
  {
    question: 'Com que frequência devo higienizar o ar-condicionado?',
    answer:
      'A frequência varia conforme o tempo de uso, a quantidade de pessoas no ambiente e a presença de poeira ou maresia. Ambientes de uso intenso, como comércios e pousadas, costumam precisar de intervalos menores. Fale com a gente para definir a rotina ideal.',
  },
  {
    question: 'A higienização resolve o mau cheiro do aparelho?',
    answer:
      'Em muitos casos, o odor está relacionado ao acúmulo de sujeira nos componentes internos, e a higienização ajuda a eliminá-lo. Se a causa for outra, a avaliação técnica indica o que deve ser feito.',
  },
  {
    question: 'Quanto tempo leva a higienização?',
    answer:
      'O tempo depende do modelo, da capacidade, do estado do equipamento e das condições de acesso ao aparelho. Ao solicitar o orçamento, informe essas características para que possamos orientar você.',
  },
];

export default function Cleaning() {
  return (
    <ServicePageTemplate
      meta={pages.cleaning}
      current="/servicos/higienizacao"
      breadcrumb="Higienização"
      eyebrow="Higienização completa"
      title="Higienização e limpeza de ar-condicionado em Praia Grande"
      intro="Limpeza técnica dos componentes internos do equipamento, para auxiliar na conservação do aparelho e na qualidade do ar que você respira em casa ou no trabalho."
      context="higienizacao"
      ctaLabel="Orçamento de higienização"
      highlights={[
        'Limpeza técnica dos componentes internos',
        'Auxilia na qualidade do ar',
        'Contribui para a conservação do equipamento',
        'Indicada para casas, comércios e pousadas',
        'Agendamento pelo WhatsApp',
      ]}
      faq={faq}
    >
      <h2>O que é a higienização de ar-condicionado</h2>
      <p>
        Com o uso, o ar-condicionado acumula poeira, umidade e resíduos em partes que não são alcançadas pela limpeza do filtro. A
        higienização completa é a limpeza técnica desses componentes, contribuindo para o bom funcionamento do aparelho e para um
        ar mais agradável no ambiente.
      </p>

      <h2>Benefícios de manter o equipamento higienizado</h2>
      <ul>
        <li>Ajuda a reduzir odores desagradáveis ao ligar o aparelho.</li>
        <li>Contribui para a qualidade do ar no ambiente.</li>
        <li>Auxilia na conservação dos componentes internos.</li>
        <li>Colabora para que o equipamento trabalhe com mais eficiência.</li>
      </ul>

      <h2>Quando fazer a higienização</h2>
      <p>
        Fique atento a sinais como mau cheiro, sujeira visível nas aletas, redução no fluxo de ar ou longos períodos sem limpeza.
        Em cidades litorâneas como Praia Grande, a umidade e a maresia também pedem atenção redobrada à conservação do equipamento.
      </p>

      <h2>Higienização para residências e empresas</h2>
      <p>
        Atendemos residências, comércios, condomínios, pousadas e escritórios. Para empresas e locais com vários aparelhos, é
        possível organizar o atendimento conforme a rotina do espaço.
      </p>
    </ServicePageTemplate>
  );
}
