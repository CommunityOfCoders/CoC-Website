import React from 'react';
import './CodeVerse.css';

/* CodeVerse: a teaser page. Just the name, huge, and when it lands. */
const WORDS = [
  { text: 'CODE', kind: 'solid' },
  { text: 'VERSE', kind: 'fill' },
];

const CodeVerse: React.FC = () => {
  let n = 0;
  return (
    <section className="cv">
      <h1 className="cv__title" aria-label="CodeVerse">
        {WORDS.map((w) => (
          <span key={w.text} className={`cv__word cv__word--${w.kind}`} data-t={w.text} aria-hidden="true">
            {w.text.split('').map((ch, i) => (
              <span key={i} className="cv__ch" style={{ '--i': n++ } as React.CSSProperties}>
                <span>{ch}</span>
              </span>
            ))}
          </span>
        ))}
      </h1>
      <p className="cv__soon">
        March <span className="cv__year">2027</span>
      </p>
    </section>
  );
};

export default CodeVerse;
