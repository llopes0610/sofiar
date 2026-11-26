import { PageMeta } from '@/components/seo/PageMeta';
import { pages } from '@/config/seo';
import { homeFaq } from '@/config/faq';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Services } from '@/components/sections/Services';
import { Signs } from '@/components/sections/Signs';
import { Differentials } from '@/components/sections/Differentials';
import { Brands } from '@/components/sections/Brands';
import { Steps } from '@/components/sections/Steps';
import { ServiceArea } from '@/components/sections/ServiceArea';
import { Portfolio } from '@/components/sections/Portfolio';
import { Testimonials } from '@/components/sections/Testimonials';
import { Faq } from '@/components/sections/Faq';
import { FinalCta } from '@/components/sections/FinalCta';

export default function Home() {
  return (
    <>
      <PageMeta meta={pages.home} />
      <Hero />
      <About />
      <Services />
      <Signs />
      <Differentials />
      <Brands />
      <Steps />
      <Portfolio />
      <Testimonials />
      <ServiceArea />
      <Faq items={homeFaq} />
      <FinalCta />
    </>
  );
}
