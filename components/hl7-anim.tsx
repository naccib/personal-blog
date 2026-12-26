import React from 'react'

// --- ER7 anatomy -----------------------------------------------------------
// One PID segment is the main piece; a few callouts on the line itself:
// the segment name, the first pipe (field separator) and the first caret
// (component separator). Empty fields are shown as a dot.

export function Er7Anatomy() {
  return (
    <figure className="er7">
      <div className="er7-scroll">
        <div className="er7-line">
          <span className="e7 e7-seg">
            <span className="e7-ring">PID</span>
            <span className="e7-lab down">segment</span>
          </span>
          <span className="e7 e7-ann">
            <span className="e7-ring">|</span>
            <span className="e7-lab up">field separator</span>
          </span>
          <span className="e7">1</span>
          <span className="e7 e7-p">|</span>
          <span className="e7 e7-empty">·</span>
          <span className="e7 e7-p">|</span>
          <span className="e7">
            EPI-000124
            <span className="e7 e7-ann e7-c">
              <span className="e7-ring">^</span>
              <span className="e7-lab down">component separator</span>
            </span>
            <span className="e7 e7-p">^^</span>HMRN<span className="e7 e7-p">^</span>MR
          </span>
          <span className="e7 e7-p">|</span>
          <span className="e7 e7-empty">·</span>
          <span className="e7 e7-p">|</span>
          <span className="e7">
            TESTPATIENT<span className="e7 e7-p">^</span>JOHN
          </span>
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
            <span>scroll to play</span>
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
