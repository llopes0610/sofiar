import { ServicePageTemplate } from '@/components/sections/ServicePageTemplate';
import { pages } from '@/config/seo';

const faq = [
  {
    question: 'Qual a diferença entre manutenção preventiva e corretiva?',
    answer:
      'A preventiva é feita periodicamente, com o equipamento funcionando, para conservar o aparelho e reduzir a chance de falhas. A corretiva acontece quando já existe um problema — como o aparelho não gelar, apresentar ruídos ou vazamentos — e começa com a avaliação técnica para identificar a causa.',
  },
  {
    question: 'De quanto em quanto tempo devo fazer a manutenção preventiva?',
    answer:
      'Depende do tipo de equipamento, do tempo de uso e do ambiente. Locais com uso intenso, muita poeira ou próximos ao mar costumam pedir intervalos menores. Consulte também o manual do fabricante e fale com a gente para definir a melhor rotina.',
  },
  {
    question: 'Meu ar-condicionado parou de gelar. Vocês fazem o conserto?',
    answer:
      'Sim, realizamos manutenção corretiva. O primeiro passo é a avaliação técnica, que identifica a origem do problema. A partir dela, explicamos o que precisa ser feito e apresentamos o orçamento antes de executar o serviço.',
  },
  {
    question: 'Atendem equipamentos de qualquer marca?',
    answer:
      'Atendemos equipamentos de diversas marcas, como Daikin, Fujitsu, Samsung, LG e outras. Somos uma empresa independente, não assistência técnica autorizada dos fabricantes.',
  },
];

export default function Maintenance() {
  return (
    <ServicePageTemplate
      meta={pages.maintenance}
      current="/servicos/manutencao"
      breadcrumb="Manutenção"
      eyebrow="Manutenção preventiva e corretiva"
      title="Manutenção e conserto de ar-condicionado em Praia Grande"
      intro="Cuidados periódicos para manter o equipamento eficiente e avaliação técnica para identificar e resolver problemas de funcionamento. Atendimento para residências e empresas em Praia Grande e região."
      context="manutencao"
      ctaLabel="Orçamento de manutenção"
      highlights={[
        'Manutenção preventiva periódica',
        'Manutenção corretiva com avaliação técnica',
        'Diagnóstico antes da execução',
        'Atendimento multimarcas',
        'Residencial e comercial',
      ]}
      faq={faq}
    >
      <h2>Manutenção preventiva</h2>
      <p>
        A manutenção preventiva reúne cuidados periódicos que contribuem para o desempenho, a eficiência e a conservação do
        equipamento. Com o aparelho em bom estado, ele tende a climatizar melhor e a trabalhar com menos esforço.
      </p>
      <p>
        Em regiões litorâneas como Praia Grande, a maresia e a umidade tornam esse acompanhamento ainda mais importante para a
        conservação das unidades interna e externa.
      </p>

      <h2>Manutenção corretiva e conserto</h2>
      <p>
        Quando o ar-condicionado apresenta algum problema, a manutenção corretiva começa por uma avaliação técnica para identificar
        a causa com segurança. Só depois de entender o que está acontecendo é que indicamos o serviço necessário.
      </p>

      <h3>Sinais de que o equipamento precisa de atenção</h3>
      <ul>
        <li>Não gela adequadamente ou demora a climatizar.</li>
        <li>Apresenta mau cheiro ao ser ligado.</li>
        <li>Faz ruídos ou vibrações incomuns.</li>
        <li>Está vazando água na parede ou no piso.</li>
        <li>O consumo de energia aumentou sem motivo aparente.</li>
        <li>Desliga sozinho ou exibe códigos de erro no display.</li>
      </ul>

      <h2>Suporte técnico especializado</h2>
      <p>
        Além da manutenção, oferecemos suporte para avaliação e resolução de problemas relacionados aos equipamentos, sempre com
        orientações claras sobre o que foi identificado e o que é recomendado.
      </p>
    </ServicePageTemplate>
  );
}
