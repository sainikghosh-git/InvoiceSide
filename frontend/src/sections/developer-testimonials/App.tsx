import { Camera, PenTool, Store, Briefcase, Languages, Boxes, CodeXml } from 'lucide-react';
const cases = [
  [
    'Design studio',
    'Set a cobalt heading, add the studio logo and save a signature for the next project.',
    PenTool,
  ],
  ['Photographer', 'Separate the shoot, retouching and travel into line items.', Camera],
  ['Consultant', 'Bill fractional hours at the agreed rate.', Briefcase],
  ['Retailer', 'Show a fixed discount before adding sales tax.', Store],
  ['Translator', 'Invoice in a different currency for each client.', Languages],
  ['Web developer', 'Duplicate last month’s maintenance invoice and edit the hours.', CodeXml],
  [
    'Maker',
    'List individual pieces and quantities. Put a purchase order number on the PDF so the buyer can match it to the delivery.',
    Boxes,
  ],
] as const;
export default function Cases() {
  return (
    <section className="rail" id="use-cases" data-reveal>
      <h2>
        How different businesses
        <br />
        use an invoice.
      </h2>
      <div className="stories">
        {cases.map(([name, copy, Icon], i) => (
          <article key={name} style={{ transitionDelay: i * 35 + 'ms' }}>
            <small>USE CASE / 0{i + 1}</small>
            <p>{copy}</p>
            <div>
              {name}
              <Icon />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
