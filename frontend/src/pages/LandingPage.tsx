import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';
import type { Status } from '../components/DecisionForm';
import { StatusMessage } from '../components/StatusMessage';

interface Props {
  question: string;
  status: Status | null;
  onQuestion: (question: string) => void;
  onContinue: () => void;
}

export function LandingPage({ question, status, onQuestion, onContinue }: Props) {
  return (
    <>
      <section className="hero">
        <h1>Hard choice?<br />Make it clear.</h1>
        <label className="lead muted" htmlFor="decision">What are you deciding?</label>
        <form className="ask" onSubmit={(e) => { e.preventDefault(); onContinue(); }}>
          <input id="decision" type="text" maxLength={500} placeholder="Type your question"
            value={question} onChange={(e) => onQuestion(e.target.value)} />
          <button type="submit" className="primary">Continue</button>
        </form>
        <StatusMessage status={status} />
      </section>
      <AboutSection />
      <ContactSection />
      <footer className="band tinted small muted">
        <div className="column">The Tiebreaker. A small app that helps you make decisions.</div>
      </footer>
    </>
  );
}
