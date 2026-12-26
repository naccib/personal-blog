import React from 'react'

// --- ER7 anatomy -----------------------------------------------------------
// One PID segment from the article's message, with the field numbers and the
// component split annotated. Annotations animate in with scroll when the
// browser supports scroll-driven animations.

const PID_FIELDS: { n: number; v: string }[] = [
  { n: 1, v: '1' },
  { n: 2, v: '' },
  { n: 3, v: 'EPI-000124^^^HMRN^MR' },
  { n: 4, v: '' },
  { n: 5, v: 'TESTPATIENT^JOHN' },
  { n: 6, v: '' },
  { n: 7, v: '19750612' },
  { n: 8, v: 'M' },
]

const PID3_PARTS: { v: string; label: string }[] = [
  { v: 'EPI-000124', label: 'Patient ID' },
  { v: '', label: '' },
  { v: '', label: '' },
  { v: 'HMRN', label: 'Assigning authority' },
  { v: 'MR', label: 'ID type' },
]

export function Er7Anatomy() {
  return (
    <figure className="er7">
      <div className="er7-scroll">
        <div className="er7-line">
          <span className="er7-seg">PID</span>
          {PID_FIELDS.map((f) => (
            <React.Fragment key={f.n}>
              <span className="er7-sep">|</span>
              <span className={`er7-field${f.n === 3 ? ' er7-hl' : ''}`} data-empty={f.v === '' ? 'true' : 'false'}>
                <i>PID-{f.n}</i>
                <b>{f.v || '\u00a0'}</b>
              </span>
            </React.Fragment>
          ))}
        </div>
        <div className="er7-comp">
          <div className="er7-comp-head">
            PID-3, split on <code>^</code>
          </div>
          <div className="er7-comp-row">
            {PID3_PARTS.map((p, i) => (
              <React.Fragment key={i}>
                {i > 0 ? <span className="er7-caret">^</span> : null}
                <span className="er7-c">
                  <b>{p.v || '\u00a0'}</b>
                  <i>{p.label || '\u00a0'}</i>
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <figcaption>
        One segment, two separators. <code>|</code> splits the fields, <code>^</code> splits a field into components.
        Nothing else in the line tells you that PID-3 is the patient identifier.
      </figcaption>
    </figure>
  )
}

// --- HL7 flow scrollytelling ----------------------------------------------
// Six beats of a flow, animated with a named view timeline on the figure so the
// whole exchange plays as the reader scrolls. Pure CSS: the published post is
// static HTML, so there is no JS to run. Without animation-timeline support
// (or with reduced motion) the same six steps render as an ordered list.

const FLOW_CAPS: React.ReactNode[] = [
  <>
    Epic sends the order: an <code>ORM^O01</code> carrying the order number and the patient.
  </>,
  <>
    You read the order, run the model on the skin image and write the result: an <code>ORU^R01</code> whose OBR names
    the test and whose OBX segments carry the impression.
  </>,
  <>
    MLLP wraps the bytes: <code>&lt;VT&gt;</code>, the message, <code>&lt;FS&gt;&lt;CR&gt;</code>, over a TCP socket.
  </>,
  <>
    Epic reads the message: MSH, PID, OBR, OBX. Every field the document requires has to be there.
  </>,
  <>
    Epic answers with an ACK: <code>MSA|AA</code> if it accepted the message.
  </>,
  <>
    The same message on a real site can still come back <code>MSA|AE</code>: the test code is not mapped. The
    document was satisfied; the build was not.
  </>,
]

export function Hl7Flow() {
  return (
    <figure className="hl7flow">
      <div className="hf-anim">
        <div className="hf-stage">
          <div className="hf-head">
            <span>HL7 v2 flow</span>
            <span>scroll</span>
          </div>
          <div className="hf-diagram">
            <div className="hf-node">
              <span>DERM-AI</span>
              <small>your product</small>
            </div>
            <div className="hf-wire" />
            <div className="hf-node">
              <span>EPIC</span>
              <small>the hospital</small>
            </div>
            <span className="hf-chip hf-ord">ORM^O01</span>
            <span className="hf-chip hf-oru">ORU^R01</span>
            <span className="hf-chip hf-msg">
              <i>&lt;VT&gt;</i> ORU^R01 <i>&lt;FS&gt;&lt;CR&gt;</i>
            </span>
            <span className="hf-checks">MSH ✓ PID ✓ OBR ✓ OBX ✓</span>
            <span className="hf-chip hf-ack">MSA|AA</span>
            <span className="hf-chip hf-ae">MSA|AE</span>
          </div>
          <div className="hf-caps">
            {FLOW_CAPS.map((c, i) => (
              <p key={i} className={`hf-cap hf-cap${i + 1}`}>
                {c}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="hf-static">
        <ol className="hf-static-list">
          {FLOW_CAPS.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ol>
      </div>
      <figcaption>
        One flow, six beats. The document covers beats one to five; the sixth is the site&rsquo;s configuration.
      </figcaption>
    </figure>
  )
}
