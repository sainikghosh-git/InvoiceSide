import Hero from '@/sections/hero/App';
import Audience from '@/sections/customer-logos/App';
import Workflow from '@/sections/ai-enabled-framework/App';
import Features from '@/sections/framework-features/App';
import Cloud from '@/sections/cloud-deployment-and-preview/App';
import Organize from '@/sections/nightwatch-and-front-end/App';
import Create from '@/sections/create-without-limits/App';
import Cases from '@/sections/developer-testimonials/App';
import Studio from '@/sections/amsterdam-community-event/App';
import { Showcase, Pricing, FAQ, Final } from '@/components/marketing/extras';
import Reveal from '@/components/motion/Reveal';
import { meta } from '@/lib/meta';
export const metadata = meta(
  'InvoiceSide — Free Online Invoice Generator',
  'Create, customize, sign and download professional invoices for your business.',
  '/',
);
export default function Home() {
  return (
    <div itemScope itemType="https://schema.org/SoftwareApplication">
      <meta itemProp="name" content="InvoiceSide" />
      <meta itemProp="applicationCategory" content="BusinessApplication" />
      <meta itemProp="operatingSystem" content="Web" />
      <div className="hero-root">
        <Hero />
      </div>
      <div className="customer-logos-root">
        <Audience />
      </div>
      <div className="ai-enabled-framework-root">
        <Workflow />
      </div>
      <div className="framework-features-root">
        <Features />
      </div>
      <div className="cloud-deployment-and-preview-root">
        <Cloud />
      </div>
      <div className="nightwatch-and-front-end-root">
        <Organize />
      </div>
      <div className="create-without-limits-root">
        <Create />
      </div>
      <Showcase />
      <div className="developer-testimonials-root">
        <Cases />
      </div>
      <div className="amsterdam-community-event-root">
        <Studio />
      </div>
      <Pricing />
      <FAQ />
      <Final />
      <Reveal />
    </div>
  );
}
