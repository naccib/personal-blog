'use client'

import React, { useMemo, useState } from 'react'

// Vignette: a small, browser-side mock of Epic. It shows what the Epic screen
// would show when the article's message is filed (Results Review), and lets the
// reader edit the three OBX lines and watch the screen follow, or the message
// bounce with MSA|AE when it breaks the document's rules.

const BASE = [
  'MSH|^~\\&|DERM-AI|DERM-DX|EPIC|EPIC|20261226175216||ORU^R01|100043-20261226175216|P|2.5.1||||||UNICODE UTF-8',
  'PID|1||EPI-000124^^^HMRN^MR||TESTPATIENT^JOHN||19750612|M',
  'ORC|RE|100043^EPIC|||||||20261226175216|PRV1001^CLINICIAN^A|',
  'OBR|1|100043^EPIC|DERM-2026-0002|DERM-AI-IMP^Dermatology AI triage impression^L|||20261226123000|||||||||PRV1001^CLINICIAN^A^^^MD||||||20261226175216|||F|',
].join('\n')

const DEFAULT_OBX = [
  'OBX|1|CWE|DERM-AI-CLASS^Dermatology AI top class^L|1|^Melanoma^DERM-AI|||A|||F|||20261226175216',
  'OBX|2|NM|DERM-AI-TOPPROB^Dermatology AI top-class probability^L|1|0.9273|%|0-100||||F|||20261226175216',
  'OBX|3|TX|DERM-AI-REPORT^Dermatology AI impression report^L|1|Dermatology AI triage impression: top class Melanoma (92.7%). Model Pro-Coder/skin-lesion-vit-finetuned. Not a diagnosis.||||||F|||20261226175216',
].join('\n')

const RESULT_STATUS: Record<string, string> = {
  C: 'Corrected', A: 'Preliminary', P: 'Preliminary', F: 'Final', I: 'In Process', O: 'Ordered', R: 'In Process', S: 'In Process', X: 'Canceled',
}
const OBX_TYPES = new Set(['ST', 'TX', 'FT', 'NM', 'NR', 'SN', 'DT', 'DTM', 'TM', 'TS', 'RP', 'CE', 'CF', 'CWE', 'CNE', 'XCN', 'ED'])
const MSG_TYPES = new Set(['ORU^R01', 'ORU^R03', 'ORM^O01', 'OMG^O19'])
const CHARSETS = new Set(['UNICODE UTF-8', '8859/1'])

type Seg = { name: string; fields: string[] }

function parse(text: string): Seg[] {
  return text
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .map((line) => ({ name: line.slice(0, 3), fields: line.slice(4).split('|') }))
}

function get(s: Seg | undefined, n: number): string {
  if (!s) return ''
  return s.name === 'MSH' ? s.fields[n - 2] ?? '' : s.fields[n - 1] ?? ''
}

export function check(text: string): { errors: string[]; segs: Seg[] } {
  const errors: string[] = []
  const segs = parse(text)
  const msh = segs[0]
  if (!msh || msh.name !== 'MSH') return { errors: ['MSH must be the first segment'], segs }

  const enc = get(msh, 2)
  if (!enc) errors.push('MSH-2 encoding characters is required')
  else if (enc.length !== 4) errors.push('MSH-2 must be four characters')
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
    const c = get(p, 3).split('^')
    if (!get(p, 3)) errors.push('PID-3 patient identifier list is required')
    else if (!c[0] || !c[3] || !c[4]) errors.push('PID-3 must be <Patient ID>^^^<Assigning Authority>^<ID Type>')
    const n = get(p, 5).split('^')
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
    if (!t) errors.push(`${label}: OBR-4 test code is required`)
    else if (t.split('^').filter(Boolean).length < 3) errors.push(`${label}: OBR-4 must be <test id>^<test name>^<coding system>`)
    const st = get(o, 25)
    if (!st) errors.push(`${label}: OBR-25 result status is required`)
    else if (!(st in RESULT_STATUS)) errors.push(`${label}: OBR-25 status "${st}" is not a supported code`)
  })

  const obxs = segs.filter((s) => s.name === 'OBX')
  obxs.forEach((b, idx) => {
    if (!/^\d+$/.test(get(b, 1))) errors.push(`OBX[${idx + 1}]: OBX-1 Set ID must be numeric`)
    const vt = get(b, 2)
    const v = get(b, 5)
    if (v && !vt) errors.push(`OBX[${idx + 1}]: OBX-2 value type is required when OBX-5 is present`)
    if (vt && !OBX_TYPES.has(vt)) errors.push(`OBX[${idx + 1}]: OBX-2 value type "${vt}" is not supported`)
    const obs = get(b, 3)
    if (!obs) errors.push(`OBX[${idx + 1}]: OBX-3 observation ID is required`)
    else if (obs.split('^').filter(Boolean).length < 3) errors.push(`OBX[${idx + 1}]: OBX-3 must be <Observation ID>^<Name>^<ID type>`)
  })

  if (obxs.length > 1) {
    const missing = obxs.filter((b) => !get(b, 4)).length
    if (missing) errors.push(`${missing} of ${obxs.length} OBX segments have no OBX-4 sub-ID; the document requires it when one result spans several OBX`)
  }

  return { errors, segs }
}

function ddmmyyyy(yyyymmdd: string): string {
  if (!/^\d{8}/.test(yyyymmdd)) return ''
  return `${yyyymmdd.slice(6, 8)}/${yyyymmdd.slice(4, 6)}/${yyyymmdd.slice(0, 4)}`
}

function stamp(yyyymmddhhmm: string): string {
  if (!/^\d{12}/.test(yyyymmddhhmm)) return ''
  return `${ddmmyyyy(yyyymmddhhmm)} ${yyyymmddhhmm.slice(8, 10)}:${yyyymmddhhmm.slice(10, 12)}`
}

export function Vignette() {
  const [obx, setObx] = useState(DEFAULT_OBX)
  const text = BASE + '\n' + obx
  const r = useMemo(() => check(text), [text])

  const seg = (n: string) => r.segs.find((s) => s.name === n)
  const msh = seg('MSH')
  const pid = seg('PID')
  const obr = seg('OBR')

  const obxWith = (code: string) => r.segs.find((s) => s.name === 'OBX' && get(s, 3).split('^')[0] === code)
  const clsSeg = obxWith('DERM-AI-CLASS')
  const probSeg = obxWith('DERM-AI-TOPPROB')
  const repSeg = obxWith('DERM-AI-REPORT')

  const cls = get(clsSeg, 5).split('^')[1] ?? get(clsSeg, 5).split('^')[0] ?? ''
  const probNum = Number(get(probSeg, 5).split('^')[0])
  const prob = Number.isFinite(probNum) ? `${(probNum * 100).toFixed(1)} %` : ''
  const abnormal = Boolean(get(clsSeg, 8))
  const report = get(repSeg, 5)

  const p3 = get(pid, 3).split('^')
  const p5 = get(pid, 5).split('^')
  const mrn = p3[0] ?? ''
  const authority = p3[3] ?? ''
  const family = p5[0] ?? ''
  const given = p5[1] ?? ''
  const sex = get(pid, 8)
  const dob = ddmmyyyy(get(pid, 7))
  const orderId = get(obr, 2).split('^')[0]
  const testName = get(obr, 4).split('^')[1] ?? get(obr, 4).split('^')[0]
  const statusCode = get(obr, 25)
  const status = RESULT_STATUS[statusCode] ?? statusCode
  const when = stamp(get(obr, 7))
  const controlId = get(msh, 10)
  const obxCount = r.segs.filter((s) => s.name === 'OBX').length
  const ok = r.errors.length === 0
  const ack = ok ? `MSA|AA|${controlId}` : `MSA|AE|${controlId}|${r.errors[0]}`

  return (
    <div className="vig vignette-root" data-vignette>
      <div className="vig-ehr">
        <div className="vig-top">
          <span className="vig-title">Results Review</span>
          <span className="vig-actions">
            <span className="vig-pill vig-ghost">Help</span>
            <span className="vig-pill">Filter</span>
            <span className="vig-pill vig-accent">+ Open order</span>
          </span>
        </div>

        <div className="vig-pt">
          <span className="vig-av">{(family[0] || '?') + (given[0] || '')}</span>
          <span className="vig-who">
            <b>{family ? `${family}, ${given}` : '—'}</b>
            <span className="vig-meta"> · {sex} · {dob} (51 y)</span>
          </span>
          <span className="vig-chips">
            <span className="vig-chip">MRN {mrn}</span>
            {authority ? <span className="vig-chip">{authority}</span> : null}
          </span>
        </div>

        <div className="vig-tabs">
          <span className="vig-tab vig-on">All</span>
          <span className="vig-tab">Lab</span>
          <span className="vig-tab">Imaging</span>
          <span className="vig-tab">Report</span>
        </div>

        {!ok ? (
          <div className="vig-reject">
            <b>No row is filed.</b> {r.errors[0]}
          </div>
        ) : (
          <>
            <div className="vig-rowcard">
              <div className="vig-rowhead">
                <span>Status</span>
                <span>Test</span>
                <span>Result</span>
                <span>Date</span>
              </div>
              <div className="vig-row">
                <span>
                  <span className="vig-dot" />
                  <b>{status}</b>
                </span>
                <span>
                  <span className="vig-name">{testName || '—'}</span>
                  <span className="vig-sub">Order {orderId} · OBX ×{obxCount}</span>
                </span>
                <span className="vig-res">
                  {cls || '—'} {abnormal ? <span className="vig-chip vig-red">Abnormal</span> : null}
                  {prob ? <small>{prob}</small> : null}
                </span>
                <span className="vig-sub">{when}</span>
              </div>
            </div>
            <div className="vig-detail">
              <div className="vig-drow">
                <span className="vig-k">Class</span>
                <span>
                  <b>{cls || '—'}</b> {abnormal ? <span className="vig-chip vig-red">{get(clsSeg, 8)}</span> : null}
                </span>
              </div>
              <div className="vig-drow">
                <span className="vig-k">Probability</span>
                <span>{prob || '—'}</span>
              </div>
              <div className="vig-drow">
                <span className="vig-k">Report</span>
                <span className="vig-txt">{report || '—'}</span>
              </div>
              <div className="vig-drow">
                <span className="vig-k">Filed from</span>
                <span>DERM-AI · Order {orderId} · Status {statusCode}</span>
              </div>
            </div>
          </>
        )}

        <div className="vig-foot">
          <span className={`vig-ack ${ok ? 'ok' : 'ae'}`}>{ok ? ack : 'MSA|AE · no result row filed'}</span>
        </div>
      </div>

      <div className="vig-edit">
        <div className="vig-lab">The OBX lines of the message (edit them)</div>
        <textarea
          className="vig-editor"
          value={obx}
          onChange={(e) => setObx(e.target.value)}
          spellCheck={false}
          rows={6}
          aria-label="OBX segments"
        />
        <div className="vig-hint">
          Change the class, break the probability, delete a sub-ID. Vignette reads the message again on every keystroke.
        </div>
      </div>
    </div>
  )
}
