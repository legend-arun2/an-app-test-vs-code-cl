const POINTS = [
  { title: 'Weigh it up.', text: 'Pros and cons, a weighted comparison table and a SWOT analysis for your options.' },
  { title: 'AI or by hand.', text: 'Ask Claude Haiku 5.5 for an analysis, or fill everything in yourself.' },
  { title: 'Kept in your browser.', text: 'Your latest 20 decisions are saved in this browser.' },
];

export function AboutSection() {
  return (
    <section id="about" className="band tinted">
      <div className="column">
        <h2 className="section-title">About The Tiebreaker. <span className="muted">A calmer way to decide.</span></h2>
        <div className="grid">
          {POINTS.map((point) => (
            <div className="tile" key={point.title}>
              <h3>{point.title}</h3>
              <p className="muted">{point.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
