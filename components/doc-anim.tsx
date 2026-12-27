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
                    ...rng('entry 45%', `contain ${14 + i * 3}%`),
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
  const x = (i: number) => 2 + i * 86
  const y = (i: number) => 2 + i * 40
  return (
    <figure className="da da-st">
      <div className="da-stage">
        <div className="da-st-wrap">
          <div className="da-st-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/blog/documentation-is-the-risk/royce.jpg" alt="Winston Royce, photographed in 1990" width="360" height="360" />
            <span>Winston Royce, 1990</span>
          </div>
          <svg
            className="da-svg"
            viewBox="0 0 430 246"
            role="img"
            aria-label="The waterfall staircase: Requirements, Design, Coding, Testing and Operations, each step signed off before the next, with an arrow looping from Operations back to Requirements."
          >
            <defs>
              <marker id="da-arr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" fill="#a8502a" />
              </marker>
            </defs>
            {STEPS.map((s, i) => (
              <g key={s} className="da-step" style={rng(`contain ${i * 5}%`, `contain ${i * 5 + 10}%`)}>
                <rect x={x(i)} y={y(i)} width="80" height="30" rx="5" />
                <text x={x(i) + 40} y={y(i) + 20} textAnchor="middle">
                  {s}
                </text>
              </g>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                className="da-lnk"
                pathLength={1}
                d={`M${x(i) + 80} ${y(i) + 15} H${x(i) + 83} V${y(i + 1) + 15} H${x(i + 1)}`}
                style={rng(`contain ${i * 5 + 3}%`, `contain ${i * 5 + 12}%`)}
              />
            ))}
            <path
              className="da-lp"
              pathLength={1}
              markerEnd="url(#da-arr)"
              d={`M${x(4) + 40} ${y(4) + 30} V235 H${x(0) + 40} V${y(0) + 30}`}
              style={rng('contain 32%', 'contain 46%')}
            />
          </svg>
        </div>
      </div>
    </figure>
  )
}

const TERM: { t?: string; c?: string; hr?: boolean }[] = [
  { t: '$ git commit -m "warn when a measurement is missing"', c: 'cmd' },
  { t: ' app/report.ts         +3 \u22121', c: 'add' },
  { t: ' docs/REQ-042.md       +1', c: 'dim' },
  { t: ' docs/RISK-042.md      +1', c: 'dim' },
  { t: ' tests/test_042.py     +6', c: 'dim' },
  { t: ' traceability  REQ-042 \u00b7 RISK-042 \u00b7 TEST-042   ok', c: 'ok' },
  { t: ' build  \u2714 allowed', c: 'ok' },
  { hr: true },
  { t: '$ git commit -m "tune the threshold"', c: 'cmd' },
  { t: ' app/report.ts         +1 \u22121', c: 'add' },
  { t: ' docs/                 nothing changed', c: 'del' },
  { t: ' traceability  REQ-041 has no covering test', c: 'bad' },
  { t: ' build  \u2716 blocked', c: 'badbig' },
]

export function BuildGate() {
  return (
    <figure className="da da-bg">
      <div className="da-stage da-bg-stage">
        <div className="da-term">
          <div className="da-tbar">
            <span>build</span>
            <span>traceability</span>
          </div>
          <div className="da-tbody">
            {TERM.map((l, i) =>
              l.hr ? (
                <div key={i} className="da-tsep" style={rng(`contain ${i * 2.4}%`, `contain ${i * 2.4 + 5}%`)} />
              ) : (
                <div key={i} className={`da-line ${l.c ?? ''}`} style={rng(`contain ${i * 2.4}%`, `contain ${i * 2.4 + 5}%`)}>
                  {l.t}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </figure>
  )
}
