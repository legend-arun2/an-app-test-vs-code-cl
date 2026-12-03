import { CONTACT_EMAIL } from '../data/contact';

/** Hidden until an address is added in data/contact.ts. */
export function ContactSection() {
  if (!CONTACT_EMAIL) return null;
  return (
    <section id="contact" className="band centered">
      <h2 className="section-title">Contact.</h2>
      <p className="muted lead">Questions or feedback? Get in touch.</p>
      <p className="lead"><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
    </section>
  );
}
