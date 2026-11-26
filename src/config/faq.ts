import { company } from './company';

export type FaqItem = { question: string; answer: string };

export const homeFaq: FaqItem[] = [
  {
    question: 'Quando devo realizar a manutenção do meu ar-condicionado?',
    answer:
      'A frequência ideal depende do tipo de equipamento, do tempo de uso diário e do ambiente onde ele está instalado. Locais próximos ao mar, com muita poeira ou com uso intenso costumam exigir cuidados mais frequentes. Também vale consultar o manual do fabricante. Se o aparelho apresentar mau cheiro, ruídos, vazamentos ou perda de rendimento, não espere: solicite uma avaliação.',
  },
  {
    question: 'Qual a diferença entre manutenção e higienização?',
    answer:
      'A higienização é a limpeza técnica dos componentes do ar-condicionado, como filtros, serpentina, bandeja e turbina, com foco na conservação do equipamento e na qualidade do ar. A manutenção envolve a verificação do funcionamento do aparelho — preventiva, para evitar problemas, ou corretiva, para identificar e resolver uma falha.',
  },
  {
    question: 'Por que meu ar-condicionado não está gelando?',
    answer:
      'Existem várias causas possíveis: filtros sujos, problemas no gás refrigerante, falhas elétricas ou em componentes, dimensionamento inadequado para o ambiente ou instalação incorreta. Somente uma avaliação técnica permite identificar o motivo com segurança. Fale conosco pelo WhatsApp para agendar.',
  },
  {
    question: 'Quais marcas são atendidas?',
    answer: `Atendemos equipamentos de diversas marcas, como ${company.brands.join(', ')} e outras disponíveis no mercado. Somos uma empresa independente e não somos assistência técnica autorizada dos fabricantes.`,
  },
  {
    question: 'Vocês atendem residências e empresas?',
    answer:
      'Sim. Atendemos residências, comércios, condomínios, pousadas, escritórios e empresas, sempre considerando as características de cada ambiente.',
  },
  {
    question: 'Como faço para solicitar um orçamento?',
    answer: `É simples: envie uma mensagem pelo WhatsApp ${company.whatsapp.display} informando o serviço desejado, o tipo de equipamento e o bairro. Assim conseguimos orientar você e combinar o atendimento.`,
  },
  {
    question: 'Qual é a região de atendimento?',
    answer: `Atendemos ${company.region.label}. Para confirmar o atendimento no seu endereço, fale com a gente pelo WhatsApp.`,
  },
  {
    question: 'Quanto custa uma instalação de ar-condicionado?',
    answer:
      'O valor depende de fatores como a capacidade do equipamento, a distância entre as unidades, a infraestrutura elétrica existente e as condições do local. Por isso, o orçamento é feito após entendermos a sua necessidade. Envie os detalhes pelo WhatsApp para receber orientações.',
  },
];
