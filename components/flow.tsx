import React from 'react'

// FlowScene: one full-viewport beat of the melanoma case, from the photograph
// to the ACK. Prose comes from the MDX children; the visual is chosen by kind.
// Everything animates with CSS scroll-driven animations (view()), so it works
// in the static published HTML with no JavaScript.

export type FlowKind = 'image' | 'model' | 'message' | 'send' | 'screen' | 'ack'

const RANKING = [
  { label: 'Melanoma', prob: 92.7 },
  { label: 'Melanocytic nevi', prob: 4.9 },
  { label: 'Benign keratosis-like lesions', prob: 0.7 },
  { label: 'Dermatofibroma', prob: 0.5 },
  { label: 'Vascular lesions', prob: 0.4 },
  { label: 'Basal cell carcinoma', prob: 0.4 },
  { label: 'Actinic keratoses', prob: 0.3 },
]

const MESSAGE = [
  'MSH|^~\\&|DERM-AI|DERM-DX|EPIC|EPIC|20261226175216||ORU^R01|100043-20261226175216|P|2.5.1||||||UNICODE UTF-8',
  'PID|1||EPI-000124^^^HMRN^MR||TESTPATIENT^JOHN||19750612|M',
  'ORC|RE|100043^EPIC|||||||20261226175216|PRV1001^CLINICIAN^A|',
  'OBR|1|100043^EPIC|DERM-2026-0002|DERM-AI-IMP^Dermatology AI triage impression^L|||20261226123000|||||||||PRV1001^CLINICIAN^A^^^MD||||||20261226175216|||F|',
  'OBX|1|CWE|DERM-AI-CLASS^Dermatology AI top class^L|1|^Melanoma^DERM-AI|||A|||F|||20261226175216',
  'OBX|2|NM|DERM-AI-TOPPROB^Dermatology AI top-class probability^L|1|0.9273|%|0-100||||F|||20261226175216',
  'OBX|3|TX|DERM-AI-REPORT^Dermatology AI impression report^L|1|Dermatology AI triage impression: top class Melanoma (92.7%). Model Pro-Coder/skin-lesion-vit-finetuned. Not a diagnosis.||||||F|||20261226175216',
]

function Visual(kind: FlowKind) {
  if (kind === 'image') {
    return (
      <div className="fs-image">
        <div className="fs-shot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/blog/epic-hl7v2-derm/isic-0000002.jpg" alt="Dermoscopic image ISIC_0000002" />
        </div>
        <div className="fs-kv">
          <div><span>image</span><b>ISIC_0000002</b></div>
          <div><span>type</span><b>dermoscopic</b></div>
          <div><span>license</span><b>CC-0</b></div>
          <div><span>clinical label</span><b>Melanoma, NOS</b></div>
        </div>
      </div>
    )
  }
  if (kind === 'model') {
    return (
      <div className="fs-bars">
        {RANKING.map((r, i) => (
          <div key={r.label} className={`fs-bar${i === 0 ? ' is-top' : ''}`}>
            <span className="fs-bl">{r.label}</span>
            <span className="fs-bt"><i style={{ width: `${r.prob}%` }} /></span>
            <span className="fs-bv">{r.prob.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    )
  }
  if (kind === 'message') {
    return (
      <div className="fs-code">
        <div className="fs-mcount"><span>ORU^R01 · ER7</span><span>7 segments · 787 bytes</span></div>
        {MESSAGE.map((line, i) => (
          <div key={i} className="fs-ml"><b>{line.slice(0, 3)}</b>{line.slice(3)}</div>
        ))}
      </div>
    )
  }
  if (kind === 'send') {
    return (
      <div className="fs-send">
        <div className="fs-pipe">
          <div className="fs-node">
            <b>DERM-AI product</b>
            <span>classify → ORU^R01 → MLLP</span>
          </div>
          <div className="fs-wire"><span className="fs-pkt" /></div>
          <div className="fs-node">
            <b>Vignette</b>
            <span>MLLP server · 127.0.0.1:2575</span>
          </div>
        </div>
        <div className="fs-frame"><b>&lt;VT&gt;</b> message <b>&lt;FS&gt;&lt;CR&gt;</b> → <b>&lt;VT&gt;</b> ACK <b>&lt;FS&gt;&lt;CR&gt;</b></div>
      </div>
    )
  }
  if (kind === 'ack') {
    return (
      <div className="fs-send">
        <div className="fs-ack">MSA|AA|100043-20261226175216</div>
      </div>
    )
  }
  return null
}

export function FlowScene({
  kind,
  step,
  title,
  children,
}: {
  kind: FlowKind
  step: string
  title: string
  children?: React.ReactNode
}) {
  const visual = Visual(kind)
  return (
    <section className={`fscene fscene-${kind}`}>
      <div className="fscene-in">
        <div className="fscene-txt">
          <div className="fscene-step">{step}</div>
          <h2>{title}</h2>
          {children}
        </div>
        {visual ? <div className="fscene-vis">{visual}</div> : null}
      </div>
    </section>
  )
}
