import { useEffect } from 'react';
import StudioPage, { IndexSection } from '../components/Studio';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | OKJTech';
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, nofollow');
  }, []);
  return (
    <StudioPage
      hero={{ eyebrow: '404', title: 'This page\nisn’t here.', text: 'It may have moved, or the address may have a typo.', cta: { to: '/', label: 'Go Home' }, secondary: { to: '/projects', label: 'See the Work' } }}
      faqs={false}
      closing={false}
    >
      <IndexSection
        title="Try one of these"
        rows={[
          { title: 'Services', text: 'What gets designed, built and looked after.', to: '/services' },
          { title: 'Work', text: 'Platforms built for clients, by sector.', to: '/projects' },
          { title: 'Contact', text: 'Share a brief and get a reply with next steps.', to: '/contact' },
        ]}
      />
    </StudioPage>
  );
}
