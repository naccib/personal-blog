import React from 'react'

// --- ER7 anatomy -----------------------------------------------------------
// One PID segment, unbroken. Three labels sit above it; an SVG overlay (in ch
// units across, px down) draws the elbow leaders and arrowheads so they land
// on the exact character. viewBox x = character cells, y = pixels below the
// label row; preserveAspectRatio="none" maps x to ch and y to px.

const ER7 = 'PID|1||EPI-000124^^^HMRN^MR||TESTPATIENT^JOHN'
const CHARS = ER7.length
const SVG_H = 82

type Ann = { label: string; left: number; target: number; straight?: boolean }

const ANNOTATIONS: Ann[] = [
  { label: 'segment', left: 1.5, target: 1.5, straight: true },
  { label: 'field separator', left: 6.5, target: 3.5 },
  { label: 'component separator', left: 20.5, target: 17.5 },
]

const ELBOW_Y = 70

function arrowHead(a: Ann): string {
  const t = a.target
  const y = ELBOW_Y
  if (a.straight) {
    // pointing down
    return `${t},${y + 8} ${t - 0.28},${y} ${t + 0.28},${y}`
  }
  const dir = a.left > a.target ? 1 : -1 // where the base sits relative to the tip
  const bx = t + dir * 0.55
  return `${t},${y} ${bx},${y - 3.5} ${bx},${y + 3.5}`
}

export function Er7Anatomy() {
  return (
    <figure className="er7">
      <div className="er7-scroll">
        <div className="er7-inner">
          {ANNOTATIONS.map((a) => (
            <span
              key={a.label}
              className="er7-lab"
              style={{ left: `${a.left}ch`, transform: a.straight ? 'translateX(-50%)' : undefined }}
            >
              <em>{a.label}</em>
            </span>
          ))}
          <svg className="er7-svg" viewBox={`0 0 ${CHARS} ${SVG_H}`} preserveAspectRatio="none" aria-hidden="true">
            {ANNOTATIONS.map((a) => (
              <path
                key={`l-${a.label}`}
                className="er7-leader"
                d={a.straight ? `M ${a.left} 20 V ${ELBOW_Y}` : `M ${a.left} 20 V ${ELBOW_Y} H ${a.target}`}
              />
            ))}
            {ANNOTATIONS.map((a) => (
              <polygon key={`h-${a.label}`} className="er7-arrow" points={arrowHead(a)} />
            ))}
          </svg>
          <code className="er7-code">{ER7}</code>
        </div>
      </div>
      <figcaption>
        One line, one segment. <code>|</code> splits the fields, <code>^</code> splits a field into components, and{' '}
        <code>~</code> repeats a field. The position is the address: field 25 of OBR is the result status, remembered
        or not.
      </figcaption>
    </figure>
  )
}

// --- HL7 flow: a conversation ----------------------------------------------
// A generic admission flow, deliberately not the derm result from further
// down the article. Six messages; each reveals as it enters the viewport.

const SCRIPT: { who: string; type: string; say: string; key?: string }[] = [
  { who: 'Epic → the ward app', type: 'ADT^A01', say: 'Jane Doe is being admitted to Ward 3, bed 12.' },
  { who: 'the ward app → Epic', type: 'ACK', say: 'Got it.', key: 'MSA|AA' },
  { who: 'Epic → the ward app', type: 'ADT^A08', say: 'Jane Doe has moved to bed 14.' },
  { who: 'the ward app → Epic', type: 'ACK', say: 'Got it.', key: 'MSA|AA' },
  { who: 'Epic → the ward app', type: 'ADT^A03', say: 'Jane Doe has been discharged.' },
  { who: 'the ward app → Epic', type: 'ACK', say: 'Got it.', key: 'MSA|AA' },
]

export function Hl7Flow() {
  return (
    <figure className="hl7flow">
      <div className="hf-anim">
        <div className="hf-stage">
          <p className="hf-head">A sample HL7 flow</p>
          <ol className="hf-script">
            {SCRIPT.map((l, i) => (
              <li key={i} className="hf-row">
                <span className="hf-who">{l.who}</span>
                <span className="hf-what">
                  <span className={`hf-type${l.type === 'ACK' ? ' ack' : ''}`}>{l.type}</span>
                  <span className="hf-say">&ldquo;{l.say}&rdquo;</span>
                  {l.key ? <span className="hf-key">{l.key}</span> : null}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="hf-static">
        <p className="hf-head">A sample HL7 flow</p>
        <ol className="hf-static-list">
          {SCRIPT.map((l, i) => (
            <li key={i}>
              <strong>{l.who}</strong> <code>{l.type}</code> &ldquo;{l.say}&rdquo;
              {l.key ? ` (${l.key})` : ''}
            </li>
          ))}
        </ol>
      </div>
      <figcaption>
        A flow is a script of a conversation. Each line is one message; the quote is what it says in plain English.
        Every message gets an answer.
      </figcaption>
    </figure>
  )
}
