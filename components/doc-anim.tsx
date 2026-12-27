import React from 'react'

// Figures for the ESC talk post. Three drawings that animate with CSS
// scroll-driven animations (view timelines), so the static published HTML
// needs no JavaScript; without support the final state is what shows.

const DOCS = [
  'Change ticket',
  'User needs',
  'System requirements',
  'Software requirements',
  'Architecture',
  'Detailed design',
  'Hazard analysis',
  'Risk control measure',
  'Unit verification records',
  'System test',
  'User acceptance testing',
  'Traceability matrix',
  'Release notes',
]

function rng(start: string, end: string) {
  return { animationRange: `${start} ${end}` } as React.CSSProperties
}

export function DocPile() {
  return (
    <figure className="da da-dp">
      <div className="da-stage">
        <div className="da-dp-count" aria-hidden="true">
          <b className="da-odo">
            <span className="da-odo-strip">
              {Array.from({ length: 14 }, (_, n) => (
                <i key={n}>{n}</i>
              ))}
            </span>
          </b>
          <span>documents for one line</span>
        </div>
        <div className="da-dp-cols">
          <div className="da-code">
            <div className="da-cbar">report.ts</div>
            <pre>
              <em># the whole change</em>
              {'\n'}
              if measurement is None:{'\n'}
              {'    '}report.warn(<em>&quot;missing&quot;</em>)
            </pre>
            <div className="da-clabel">one line of code</div>
          </div>
          <div className="da-pile">
            {DOCS.map((d, i) => (
              <span
                key={d}
                className="da-card"
                style={
                  {
                    ...rng('entry 70%', `contain ${8 + i * 6}%`),
                    '--rot': `${((i % 5) - 2) * 1.1}deg`,
                    top: `${i * 26}px`,
                    left: `${(i % 3) * 4}px`,
                  } as React.CSSProperties
                }
              >
                <b>{String(i + 1).padStart(2, '0')}</b>
                {d}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}

const STEPS = ['Requirements', 'Design', 'Coding', 'Testing', 'Operations']

export function Staircase() {
  const x = (i: number) => 4 + i * 125
  const y = (i: number) => 4 + i * 44
  return (
    <figure className="da da-st">
      <div className="da-stage">
        <svg
          className="da-svg"
          viewBox="0 0 640 262"
          role="img"
          aria-label="The waterfall staircase: Requirements, Design, Coding, Testing and Operations, each step signed off before the next, with an arrow looping from Operations back to Requirements: other life cycles can also be used (IEC 62304, p. 38)."
        >
          <defs>
            <marker id="da-arr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill="#a8502a" />
            </marker>
          </defs>
          {STEPS.map((s, i) => (
            <g key={s} className="da-step" style={rng(`contain ${i * 9}%`, `contain ${i * 9 + 14}%`)}>
              <rect x={x(i)} y={y(i)} width="108" height="36" rx="5" />
              <text x={x(i) + 54} y={y(i) + 23} textAnchor="middle">
                {s}
              </text>
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              className="da-lnk"
              pathLength={1}
              d={`M${x(i) + 108} ${y(i) + 18} H${x(i) + 116} V${y(i + 1) + 18} H${x(i + 1)}`}
              style={rng(`contain ${i * 9 + 5}%`, `contain ${i * 9 + 16}%`)}
            />
          ))}
          <path
            className="da-lp"
            pathLength={1}
            markerEnd="url(#da-arr)"
            d={`M${x(4) + 54} ${y(4) + 36} V244 H${x(0) + 54} V${y(0) + 36}`}
            style={rng('contain 55%', 'contain 80%')}
          />
          <text className="da-lplabel" x="320" y="236" textAnchor="middle" style={rng('contain 70%', 'contain 88%')}>
            other life cycles can also be used (IEC 62304, p. 38)
          </text>
        </svg>
      </div>
    </figure>
  )
}

export function Drift() {
  return (
    <figure className="da da-dr">
      <div className="da-stage">
        <div className="da-dr-wrap">
          <div className="da-dr-lab">the software</div>
          <div className="da-dr-line">
            <span className="da-dr-bar da-dr-code" style={rng('entry 70%', 'contain 40%') as React.CSSProperties} />
          </div>
          <div className="da-dr-lab">the documentation</div>
          <div className="da-dr-line">
            <span className="da-dr-bar da-dr-docs" style={rng('entry 70%', 'contain 62%') as React.CSSProperties} />
            <span className="da-dr-gap" style={rng('contain 55%', 'contain 72%') as React.CSSProperties}>
              <span>what the documents no longer describe</span>
            </span>
          </div>
        </div>
      </div>
    </figure>
  )
}
