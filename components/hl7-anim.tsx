import React from 'react'

// --- ER7 anatomy -----------------------------------------------------------
// The segment is one unbroken string. Three labels sit above it and point at
// the characters with elbow leaders (vertical drop, horizontal run, arrowhead).
// Positions are in ch, so they line up with a monospaced line by construction.

const ER7 = 'PID|1||EPI-000124^^^HMRN^MR||TESTPATIENT^JOHN'

type Ann = { label: string; left: number; target: number; straight?: boolean }

const ANNOTATIONS: Ann[] = [
  { label: 'segment', left: 1.5, target: 1.5, straight: true },
  { label: 'field separator', left: 6.5, target: 3.5 },
  { label: 'component separator', left: 20.5, target: 17.5 },
]

export function Er7Anatomy() {
  return (
    <figure className="er7">
      <div className="er7-scroll">
        <div className="er7-inner">
          {ANNOTATIONS.map((a) => {
            const left = Math.min(a.left, a.target)
            const width = Math.abs(a.left - a.target)
            const head = a.straight ? 'd' : a.left > a.target ? 'l' : 'r'
            return (
              <React.Fragment key={a.label}>
                <span className="er7-lab" style={{ left: `${a.left}ch`, transform: a.straight ? 'translateX(-50%)' : undefined }}>
                  <em>{a.label}</em>
                </span>
                <span className="er7-drop" style={{ left: `${a.left}ch` }} />
                {a.straight ? null : <span className="er7-run" style={{ left: `${left}ch`, width: `${width}ch` }} />}
                <span className={`er7-head er7-head-${head}`} style={{ left: `${a.target}ch` }} />
              </React.Fragment>
            )
          })}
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
// down the article. Six messages; each reveals as the reader scrolls, and
// stays on screen, so by the end the whole conversation is visible.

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
          <div className="hf-head">
            <span>HL7 v2 flow</span>
            <span>six messages</span>
          </div>
          <ol className="hf-script">
            {SCRIPT.map((l, i) => (
              <li key={i} className={`hf-row hf-row${i + 1}`}>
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
