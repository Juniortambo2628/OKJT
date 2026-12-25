import { Check } from 'lucide-react';
import { Container, PillLink, SectionHeading } from './ui.js';
import { labelCase } from './labelCase.js';
import { SECTION_OFFSET } from './SectionNav.js';

/**
 * Plan cards. Each plan: `{ id, name, price, tagline, lines, cta: { to, label }, highlight }`,
 * already worded (prices, limits): where they come from is the project's business.
 * `footnote` sits under the cards.
 */
export default function PricingSection({ id = 'pricing', eyebrow = 'Pricing', title, text, plans, footnote }) {
  return (
    <section id={id} className={`${SECTION_OFFSET} py-24`}>
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          text={text}
        />
        <div className="mx-auto mt-14 grid grid-cols-1 max-w-5xl gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col overflow-hidden rounded-[2rem] p-8 sm:p-10 ${plan.highlight
                ? 'bg-fill text-on-ink shadow-[0_40px_80px_-40px_color-mix(in_srgb,var(--okjt-shadow,var(--color-ink))_80%,transparent)]'
                : 'border border-line bg-surface'}`}
            >
              {plan.highlight && <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent-soft/20 blur-2xl" aria-hidden="true" />}
              <div className={`text-sm leading-4 font-semibold ${plan.highlight ? 'text-accent-on-fill' : 'text-accent'}`}>{labelCase(plan.name)}</div>
              <div className={`mt-3 font-display text-3xl font-light tracking-tight sm:text-4xl ${plan.highlight ? 'text-on-ink' : 'text-ink'}`}>{plan.price}</div>
              <div className={`mt-2 text-sm ${plan.highlight ? 'text-on-ink/70' : 'text-soft'}`}>{plan.tagline}</div>
              <ul className="mt-8 flex-1 space-y-3 text-sm">
                {plan.lines.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${plan.highlight ? 'bg-on-ink/10 text-accent-on-fill' : 'bg-tint text-accent'}`}>
                      <Check className="h-3 w-3" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              <PillLink to={plan.cta.to} variant={plan.highlight ? 'light' : 'dark'} className="mt-10">{plan.cta.label}</PillLink>
            </div>
          ))}
        </div>
        {footnote && (
          <div className="mt-8 text-center text-sm text-soft">
            {footnote}
          </div>
        )}
      </Container>
    </section>
  );
}
