import { PenTool, Store, Building2, BriefcaseBusiness, Camera, CodeXml, Compass } from 'lucide-react';
const audiences = [
  ['Freelancers', PenTool],
  ['Agencies', Building2],
  ['Consultants', BriefcaseBusiness],
  ['Retailers', Store],
  ['Photographers', Camera],
  ['Developers', CodeXml],
  ['Architects', Compass],
] as const;
export default function Audience() {
  return (
    <div className="rail strip">
      <p>
        Made for people
        <br />
        who work independently
      </p>
      <div className="overflow-hidden" tabIndex={0} role="region" aria-label="Who uses invoicing">
        <div className="run">
          {[0, 1].map((i) => (
            <ul key={i} aria-hidden={i === 1}>
              {audiences.map(([name, Icon]) => (
                <li key={name}>
                  <Icon />
                  {name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
