'use client'

import React, { useMemo, useState } from 'react'

// Vignette: a small, browser-side mock of Epic's Incoming Ancillary Results
// interface. It parses an ER7 message, checks the fields the published
// document requires, and answers with the ACK a real Epic would send.

const SAMPLE = [
  'MSH|^~\\&|DERM-AI|DERM-DX|EPIC|EPIC|20261226175216||ORU^R01|100043-20261226175216|P|2.5.1||||||UNICODE UTF-8',
  'PID|1||EPI-000124^^^HMRN^MR||TESTPATIENT^JOHN||19750612|M',
  'ORC|RE|100043^EPIC|||||||20261226175216|PRV1001^CLINICIAN^A|',
  'OBR|1|100043^EPIC|DERM-2026-0002|DERM-AI-IMP^Dermatology AI triage impression^L|||20261226123000|||||||||PRV1001^CLINICIAN^A^^^MD||||||20261226175216|||F|',
  'OBX|1|CWE|DERM-AI-CLASS^Dermatology AI top class^L|1|^Melanoma^DERM-AI|||A|||F|||20261226175216',
  'OBX|2|NM|DERM-AI-TOPPROB^Dermatology AI top-class probability^L|1|0.9273|%|0-100||||F|||20261226175216',
  'OBX|3|TX|DERM-AI-REPORT^Dermatology AI impression report^L|1|Dermatology AI triage impression: top class Melanoma (92.7%). Model Pro-Coder/skin-lesion-vit-finetuned. Not a diagnosis.||||||F|||20261226175216',
].join('\n')

const PRESETS: { name: string; text: string }[] = [
  { name: 'the message that passes', text: SAMPLE },
  {
    name: 'PID-3 without an assigning authority',
    text: SAMPLE.replace('EPI-000124^^^HMRN^MR', 'EPI-000124'),
  },
  {
    name: 'three OBX and no sub-ID',
    text: SAMPLE.replace('|1|^Melanoma^DERM-AI|', '||^Melanoma^DERM-AI|')
      .replace('|1|0.9273|', '||0.9273|')
      .replace('|1|Dermatology AI triage', '||Dermatology AI triage'),
  },
  { name: 'UTF-8 instead of UNICODE UTF-8', text: SAMPLE.replace('UNICODE UTF-8', 'UTF-8') },
]

const RESULT_STATUS = new Set(['C', 'A', 'P', 'F', 'I', 'O', 'R', 'S', 'X'])
const OBX_TYPES = new Set(['ST', 'TX', 'FT', 'NM', 'NR', 'SN', 'DT', 'DTM', 'TM', 'TS', 'RP', 'CE', 'CF', 'CWE', 'CNE', 'XCN', 'ED'])
const MSG_TYPES = new Set(['ORU^R01', 'ORU^R03', 'ORM^O01', 'OMG^O19'])
const CHARSETS = new Set(['UNICODE UTF-8', '8859/1'])

type Seg = { name: string; fields: string[]; raw: string }

function parse(text: string): Seg[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  return lines.map((line) => ({ name: line.slice(0, 3), fields: line.slice(4).split('|'), raw: line }))
}

// Fields of a segment, numbered the HL7 way (MSH-1 is the separator itself).
function numbered(s: Seg): { id: string; v: string }[] {
  const out: { id: string; v: string }[] = []
  if (s.name === 'MSH') {
    out.push({ id: 'MSH-1', v: '|' })
    s.fields.forEach((v, i) => out.push({ id: `MSH-${i + 2}`, v }))
  } else {
    s.fields.forEach((v, i) => out.push({ id: `${s.name}-${i + 1}`, v }))
  }
  return out
}

function get(s: Seg, n: number): string {
  if (!s) return ''
  return s.name === 'MSH' ? s.fields[n - 2] ?? '' : s.fields[n - 1] ?? ''
}

export function check(text: string): { errors: string[]; warnings: string[]; segs: Seg[] } {
  const errors: string[] = []
  const warnings: string[] = []
  const segs = parse(text)
  const msh = segs[0]
  if (!msh || msh.name !== 'MSH') return { errors: ['MSH must be the first segment'], warnings, segs }

  const enc = get(msh, 2)
  if (!enc) errors.push('MSH-2 encoding characters is required')
  else if (enc.length !== 4) errors.push('MSH-2 must be four characters (component, repetition, escape, subcomponent)')
  const type = get(msh, 9)
  if (!type) errors.push('MSH-9 message type is required')
  else if (!MSG_TYPES.has(type)) errors.push(`MSH-9 message type ${type} is not handled by this interface`)
  const pid = get(msh, 11)
  if (!pid) errors.push('MSH-11 processing ID is required')
  else if (!['D', 'P', 'T'].includes(pid)) errors.push('MSH-11 must be D, P or T')
  if (!get(msh, 12)) errors.push('MSH-12 version ID is required')
  const cs = get(msh, 18)
  if (cs && !CHARSETS.has(cs)) errors.push(`MSH-18 character set "${cs}" is not accepted (UNICODE UTF-8 or 8859/1)`)

  const seg = (n: string) => segs.find((s) => s.name === n)
  const p = seg('PID')
  if (!p) errors.push('PID segment is required')
  else {
    const c = (get(p, 3) || '').split('^')
    if (!get(p, 3)) errors.push('PID-3 patient identifier list is required')
    else if (!c[0] || !c[3] || !c[4]) errors.push('PID-3 must be <Patient ID>^^^<Assigning Authority>^<ID Type>')
    const n = (get(p, 5) || '').split('^')
    if (!get(p, 5)) errors.push('PID-5 patient name is required')
    else if (!n[0] || !n[1]) errors.push('PID-5 must contain last name and first name')
  }

  const obrs = segs.filter((s) => s.name === 'OBR')
  if (!obrs.length) errors.push('at least one OBR segment is required for a result')
  obrs.forEach((o, idx) => {
    const label = `OBR[${idx + 1}]`
    if (!/^\d+$/.test(get(o, 1))) errors.push(`${label}: OBR-1 Set ID must be numeric`)
    if (!get(o, 2)) errors.push(`${label}: OBR-2 placer order number is required`)
    const t = get(o, 4)
    if (!t) errors.push(`${label}: OBR-4 universal service ID (test code) is required`)
    else {
      const c = t.split('^')
      if (!c[0] || !c[1] || !c[2]) errors.push(`${label}: OBR-4 must be <test id>^<test name>^<coding system>`)
    }
    const st = get(o, 25)
    if (!st) errors.push(`${label}: OBR-25 result status is required`)
    else if (!RESULT_STATUS.has(st)) errors.push(`${label}: OBR-25 status "${st}" is not a supported code`)
  })

  const obxs = segs.filter((s) => s.name === 'OBX')
  obxs.forEach((b, idx) => {
    const id = get(b, 1)
    if (!/^\d+$/.test(id)) errors.push(`OBX[${idx + 1}]: OBX-1 Set ID must be numeric`)
    const vt = get(b, 2)
    const v = get(b, 5)
    if (v && !vt) errors.push(`OBX[${idx + 1}]: OBX-2 value type is required when OBX-5 is present`)
    if (vt && !OBX_TYPES.has(vt)) errors.push(`OBX[${idx + 1}]: OBX-2 value type "${vt}" is not supported`)
    const obs = get(b, 3)
    if (!obs) errors.push(`OBX[${idx + 1}]: OBX-3 observation ID is required`)
    else {
      const c = obs.split('^')
      if (!c[0] || !c[2]) errors.push(`OBX[${idx + 1}]: OBX-3 must be <Observation ID>^<Name>^<ID type>`)
    }
    if (vt === 'NM' && v && get(b, 7) && !get(b, 8)) {
      const m = get(b, 7).match(/^\s*(-?[\d.]+)\s*-\s*(-?[\d.]+)\s*$/)
      const num = Number(v.split('^')[0])
      if (m && Number.isFinite(num)) {
        const lo = Number(m[1])
        const hi = Number(m[2])
        if (num < lo || num > hi) warnings.push(`OBX[${idx + 1}]: value outside OBX-7 reference range, and OBX-8 is empty`)
      }
    }
  })

  if (obxs.length > 1) {
    const missing = obxs.filter((b) => !get(b, 4)).length
    if (missing) errors.push(`${missing} of ${obxs.length} OBX segments have no OBX-4 sub-ID; the document requires it when one result spans several OBX`)
  }

  return { errors, warnings, segs }
}

export function Vignette() {
  const [text, setText] = useState(SAMPLE)
  const r = useMemo(() => check(text), [text])
  const msh = r.segs[0]
  const ctrl = msh && msh.name === 'MSH' ? get(msh, 10) : ''
  const acks = r.errors.length
    ? `MSA|AE|${ctrl}|${r.errors[0]}`
    : `MSA|AA|${ctrl}`

  return (
    <div className="vig vignette-root" data-vignette>
      <div className="vig-head">
        <span className="vig-title">Vignette</span>
        <span className="vig-sub">a mock Epic, in your browser. Edit the message and watch it parse.</span>
      </div>
      <div className="vig-cols">
        <div className="vig-left">
          <textarea
            className="vig-editor"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            rows={9}
            aria-label="ER7 message"
          />
          <div className="vig-presets">
            {PRESETS.map((p) => (
              <button key={p.name} type="button" onClick={() => setText(p.text)}>
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="vig-right">
          <div className={`vig-ack ${r.errors.length ? 'ae' : 'aa'}`}>{acks}</div>
          {r.errors.length ? (
            <ul className="vig-msgs">
              {r.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          ) : null}
          {r.warnings.length ? (
            <ul className="vig-msgs warn">
              {r.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          ) : null}
          <div className="vig-parsed">
            <div className="vig-lab">how Vignette reads it</div>
            {r.segs.map((s, i) => (
              <div key={i} className="vig-seg">
                <div className="vig-segname">{s.name}</div>
                <div className="vig-fields">
                  {numbered(s)
                    .filter((f) => f.v !== '')
                    .slice(0, 8)
                    .map((f) => (
                      <span key={f.id} className="vig-field">
                        <i>{f.id}</i>
                        {f.v}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
