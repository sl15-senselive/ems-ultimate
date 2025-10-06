"use client"

import { useState, useEffect } from "react"
import EmailQuotePopup from "@/components/email-quote-popup"

export default function ExistingCalculator() {
  const [meterCount, setMeterCount] = useState(5)
  const [gateways, setGateways] = useState(1)
  const [sims, setSims] = useState(1)
  const [install, setInstall] = useState("10000")
  const [defaultLog, setDefaultLog] = useState("15")
  const [scada, setScada] = useState("0")
  const [scadaCustom, setScadaCustom] = useState(0)
  const [sld, setSld] = useState("0")
  const [sldCustom, setSldCustom] = useState(0)
  const [rtMail, setRtMail] = useState("0")
  const [rtCustom, setRtCustom] = useState(0)
  const [fiveMin, setFiveMin] = useState("0")
  const [fiveMinQty, setFiveMinQty] = useState(1)
  const [reports, setReports] = useState("0")
  const [priority, setPriority] = useState("0")
  const [discount, setDiscount] = useState(0)
  const [gst, setGst] = useState(false)
  const [showEmailPopup, setShowEmailPopup] = useState(false)

  const [summary, setSummary] = useState({
    meters: 0,
    platform: "—",
    hw: "—",
    sim: "—",
    install: "—",
    scada: "—",
    sld: "—",
    rt: "—",
    five: "—",
    reports: "—",
    priority: "—",
    discount: "—",
    gst: "—",
    total: "—",
    monthly: "—",
  })

  const perMeterRate = (meters: number) => {
    if (meters === 1) return { mode: 'flat', amount: 3000 }
    if (meters >= 2 && meters <= 5) return { mode: 'per', amount: 1100 }
    if (meters <= 10) return { mode: 'per', amount: 1000 }
    if (meters <= 25) return { mode: 'per', amount: 900 }
    if (meters <= 50) return { mode: 'per', amount: 800 }
    return { mode: 'custom', amount: 0 }
  }

  const formatINR = (n: number) => {
    return '₹' + (isNaN(n) ? 0 : n).toLocaleString('en-IN', { maximumFractionDigits: 0 })
  }

  const selectedCustomAmount = (selectValue: string, customValue: number) => {
    const v = selectValue
    const isCustom = v.startsWith('custom') || v.startsWith('rtcustom') || v === 'custom'
    if (v === '0') return 0
    if (isCustom) return Math.max(0, customValue)
    return Math.max(0, parseInt(v || '0', 10))
  }

  const recalc = () => {
    const m = Math.max(1, meterCount)
    const rate = perMeterRate(m)
    let platformSubtotal = 0
    if (rate.mode === 'flat') platformSubtotal = rate.amount
    else if (rate.mode === 'per') platformSubtotal = rate.amount * m
    else platformSubtotal = 0

    // Hardware & SIM
    const hwSubtotal = Math.max(0, gateways) * 5800
    const simSubtotal = Math.max(0, sims) * 1100

    // Installation
    const installSubtotal = parseInt(install || '0', 10)

    // Defaults → map defaultLog to fiveMin add-on when 5 minutes chosen
    let fiveAnnualDefault = 0
    if (defaultLog === '5') { fiveAnnualDefault = m * 708 }

    // Add‑ons (SCADA/SLD/Realtime Mail)
    const scadaSubtotal = selectedCustomAmount(scada, scadaCustom)
    const sldSubtotal = selectedCustomAmount(sld, sldCustom)
    const rtSubtotal = selectedCustomAmount(rtMail, rtCustom)

    // 5‑min add‑on (explicit)
    let fiveAnnualExtra = 0
    if (fiveMin === 'all') fiveAnnualExtra = m * 708 // 59*12
    if (fiveMin === 'some') fiveAnnualExtra = Math.min(m, Math.max(1, fiveMinQty)) * 708

    // If default 5‑min is selected and user also selected add‑on, avoid double charge
    const fiveAnnual = Math.max(fiveAnnualDefault, fiveAnnualExtra)

    const reportsAnnual = (parseInt(reports || '0', 10) === 1) ? 249 * 12 : 0
    const priorityAnnual = (parseInt(priority || '0', 10) === 1) ? 3999 * 12 : 0

    // Subtotal before discount & tax
    const sub = platformSubtotal + hwSubtotal + simSubtotal + installSubtotal + scadaSubtotal + sldSubtotal + rtSubtotal + fiveAnnual + reportsAnnual + priorityAnnual

    // Discount
    const dPct = Math.min(100, Math.max(0, discount))
    const dAmt = Math.round(sub * (dPct / 100))
    const afterDisc = sub - dAmt

    // GST
    const gstAmt = gst ? Math.round(afterDisc * 0.18) : 0
    const grand = afterDisc + gstAmt

    // Output
    setSummary({
      meters: m,
      platform: formatINR(platformSubtotal),
      hw: formatINR(hwSubtotal),
      sim: formatINR(simSubtotal),
      install: rate.mode === 'custom' ? 'Custom' : formatINR(installSubtotal),
      scada: formatINR(scadaSubtotal),
      sld: formatINR(sldSubtotal),
      rt: formatINR(rtSubtotal),
      five: formatINR(fiveAnnual),
      reports: formatINR(reportsAnnual),
      priority: formatINR(priorityAnnual),
      discount: dPct ? ('− ' + formatINR(dAmt)) : '—',
      gst: gstAmt ? formatINR(gstAmt) : '—',
      total: formatINR(grand),
      monthly: formatINR(grand) + ' / year',
    })
  }

  const resetForm = () => {
    setMeterCount(5)
    setGateways(1)
    setSims(1)
    setInstall('10000')
    setDefaultLog('15')
    setScada('0')
    setScadaCustom(0)
    setSld('0')
    setSldCustom(0)
    setRtMail('0')
    setRtCustom(0)
    setFiveMin('0')
    setFiveMinQty(1)
    setReports('0')
    setPriority('0')
    setDiscount(0)
    setGst(false)
  }

  const getRateChipText = () => {
    const r = perMeterRate(meterCount)
    if (r.mode === 'flat') return `Flat ₹${r.amount.toLocaleString('en-IN')}`
    if (r.mode === 'per') return `₹${r.amount.toLocaleString('en-IN')} / meter / year`
    return 'Enterprise mode – Custom quote'
  }

  useEffect(() => {
    recalc()
  }, [meterCount, gateways, sims, install, defaultLog, scada, scadaCustom, sld, sldCustom, rtMail, rtCustom, fiveMin, fiveMinQty, reports, priority, discount, gst])

  return (
    <div style={{
      margin: 0,
      background: 'linear-gradient(180deg, #f8fafc, #eef2ff)',
      color: '#0f172a',
      font: "14px/1.5 system-ui, 'Segoe UI', Roboto, Helvetica, Arial",
      minHeight: '100vh'
    }}>
      <style jsx>{`
        :root {
          --bg: #f6f7fb;
          --card: #ffffff;
          --muted: #475569;
          --text: #0f172a;
          --accent: #2563eb;
          --accent2: #059669;
          --danger: #dc2626;
          --line: #e5e7eb;
        }
        * {
          box-sizing: border-box;
        }
        .wrap {
          max-width: 1120px;
          margin: 24px auto;
          padding: 0 16px;
        }
        h1 {
          font-size: 24px;
          margin: 0 0 8px;
        }
        h2 {
          font-size: 16px;
          margin: 18px 0 8px;
          color: #111827;
        }
        .grid {
          display: grid;
          gap: 16px;
        }
        @media(min-width: 980px) {
          .grid {
            grid-template-columns: 2fr 1fr;
          }
        }
        .card {
          background: var(--card);
          border: 1px solid var(--line);
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, .06);
        }
        label {
          display: block;
          margin: 8px 0 4px;
          color: #334155;
          font-weight: 600;
        }
        input[type=number], select {
          width: 100%;
          padding: 10px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: #fff;
          color: var(--text);
        }
        input[type=checkbox] {
          width: auto;
        }
        .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .kpi {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px dashed #d1d5db;
        }
        .kpi:last-child {
          border-bottom: none;
        }
        .kpi b {
          color: #111827;
        }
        .total {
          font-size: 22px;
          font-weight: 800;
          color: var(--accent2);
        }
        .muted {
          color: var(--muted);
        }
        .pill {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 999px;
          background: #eef2ff;
          border: 1px solid #e2e8f0;
          color: #1e293b;
          font-size: 12px;
        }
        .inline {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .btn {
          appearance: none;
          border: 1px solid #bfdbfe;
          background: #eff6ff;
          color: #1e3a8a;
          padding: 10px 14px;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 700;
        }
        .btn.primary {
          background: linear-gradient(90deg, #2563eb, #60a5fa);
          border: none;
          color: #fff;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
        }
        .table th, .table td {
          padding: 8px;
          border-bottom: 1px solid #e2e8f0;
          text-align: left;
        }
        .table th {
          background: #f8fafc;
          color: #0f172a;
        }
        .right {
          text-align: right;
        }
        .footer {
          margin-top: 8px;
          color: #475569;
        }
        .accent {
          color: #0ea5e9;
        }
        .note {
          font-size: 12px;
          color: #64748b;
        }
        .banner {
          margin: 8px 0 0;
          padding: 8px 10px;
          border: 1px dashed #93c5fd;
          background: #eff6ff;
          border-radius: 10px;
          color: #1e40af;
          font-weight: 600;
        }
      `}</style>

      <div className="wrap">
        <h1>SenseLive EMS – Quote Builder (Per‑Meter)</h1>
        <div className="muted">Per‑meter platform pricing with independent hardware & SIM, installation slabs, and site‑level add‑ons. <span className="note">Default data logging is <b>15‑minute</b>. Priority support is site‑level (not per‑meter).</span></div>

        {meterCount > 50 && (
          <div className="banner">Enterprise mode ({'>'}50 meters). Platform & installation are custom quoted. Please contact sales.</div>
        )}

        <div className="grid">
          {/* LEFT: INPUTS */}
          <div className="card">
            <h2>1) Platform (Per‑Meter, Annual)</h2>
            <div className="row">
              <div>
                <label htmlFor="meterCount">Meters to monitor</label>
                <input
                  id="meterCount"
                  type="number"
                  min="1"
                  step="1"
                  value={meterCount}
                  onChange={(e) => setMeterCount(parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <label>Per‑meter rate (auto by slab)</label>
                <div className="pill">{getRateChipText()}</div>
              </div>
            </div>

            <table className="table" style={{ marginTop: '10px' }}>
              <thead>
                <tr><th>Slab</th><th>Rule</th><th className="right">Rate</th></tr>
              </thead>
              <tbody>
                <tr><td>Solo</td><td>Exactly 1 meter</td><td className="right">₹3,000 total</td></tr>
                <tr><td>Mini‑5</td><td>2–5 meters</td><td className="right">₹1,100 / meter / year</td></tr>
                <tr><td>Shop‑10</td><td>6–10</td><td className="right">₹1,000 / meter / year</td></tr>
                <tr><td>Plant‑25</td><td>11–25</td><td className="right">₹900 / meter / year</td></tr>
                <tr><td>Campus‑50</td><td>26–50</td><td className="right">₹800 / meter / year</td></tr>
                <tr><td>Enterprise Mode</td><td>{'>'}50 meters</td><td className="right">Custom quotation</td></tr>
              </tbody>
            </table>

            <h2>2) Hardware / Site</h2>
            <div className="row">
              <div>
                <label htmlFor="gateways">7400D Gateways (₹5,800 each)</label>
                <input
                  id="gateways"
                  type="number"
                  min="0"
                  step="1"
                  value={gateways}
                  onChange={(e) => setGateways(parseInt(e.target.value) || 0)}
                />
              </div>
              <div>
                <label htmlFor="sims">M2M SIMs (₹1,100 each)</label>
                <input
                  id="sims"
                  type="number"
                  min="0"
                  step="1"
                  value={sims}
                  onChange={(e) => setSims(parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            <h2>3) Installation</h2>
            <div className="row">
              <div>
                <label htmlFor="install">Select installation slab</label>
                <select id="install" value={install} onChange={(e) => setInstall(e.target.value)}>
                  <option value="0">None</option>
                  <option value="10000">Up to 5 meters – ₹10,000</option>
                  <option value="15000">Up to 20 meters – ₹15,000</option>
                  <option value="30000">Up to 50 meters – ₹30,000</option>
                  <option value="999999">Enterprise ({'>'}50 meters) – Custom</option>
                </select>
              </div>
            </div>

            <h2>4) Defaults</h2>
            <div className="row">
              <div>
                <label htmlFor="defaultLog">Default data logging</label>
                <select id="defaultLog" value={defaultLog} onChange={(e) => setDefaultLog(e.target.value)}>
                  <option value="15">15‑minute (included)</option>
                  <option value="5">5‑minute (applies add‑on to all meters)</option>
                </select>
              </div>
              <div>
                <label>&nbsp;</label>
                <div className="note">5‑minute logging is billed as ₹708/meter/year and will apply to all meters when selected here.</div>
              </div>
            </div>

            <h2>5) Add‑Ons (Site‑level)</h2>
            <div className="row">
              <div>
                <label htmlFor="scada">Live SCADA design (one‑time)</label>
                <select id="scada" value={scada} onChange={(e) => setScada(e.target.value)}>
                  <option value="0">None</option>
                  <option value="1600">Up to 10 devices – ₹1,600</option>
                  <option value="3000">Up to 20 devices – ₹3,000</option>
                  <option value="custom30">Up to 30 devices – Custom…</option>
                  <option value="custom40">Up to 40 devices – Custom…</option>
                  <option value="custom50">Up to 50 devices – Custom…</option>
                </select>
              </div>
              {(scada.startsWith('custom')) && (
                <div>
                  <label htmlFor="scadaCustom">SCADA custom amount (₹)</label>
                  <input
                    id="scadaCustom"
                    type="number"
                    min="0"
                    step="100"
                    value={scadaCustom}
                    onChange={(e) => setScadaCustom(parseInt(e.target.value) || 0)}
                  />
                </div>
              )}
            </div>

            <div className="row" style={{ marginTop: '6px' }}>
              <div>
                <label htmlFor="sld">SLD (Single‑Line Diagram) design (one‑time)</label>
                <select id="sld" value={sld} onChange={(e) => setSld(e.target.value)}>
                  <option value="0">None</option>
                  <option value="custom">Custom amount…</option>
                </select>
              </div>
              {sld === 'custom' && (
                <div>
                  <label htmlFor="sldCustom">SLD custom amount (₹)</label>
                  <input
                    id="sldCustom"
                    type="number"
                    min="0"
                    step="100"
                    value={sldCustom}
                    onChange={(e) => setSldCustom(parseInt(e.target.value) || 0)}
                  />
                </div>
              )}
            </div>

            <div className="row" style={{ marginTop: '6px' }}>
              <div>
                <label htmlFor="rtMail">Realtime mail alerts (one‑time)</label>
                <select id="rtMail" value={rtMail} onChange={(e) => setRtMail(e.target.value)}>
                  <option value="0">None</option>
                  <option value="500">Up to 10 devices – ₹500</option>
                  <option value="900">Up to 20 devices – ₹900</option>
                  <option value="rtcustom30">Up to 30 devices – Custom…</option>
                  <option value="rtcustom40">Up to 40 devices – Custom…</option>
                  <option value="rtcustom50">Up to 50 devices – Custom…</option>
                </select>
              </div>
              {(rtMail.startsWith('rtcustom')) && (
                <div>
                  <label htmlFor="rtCustom">Realtime mail custom amount (₹)</label>
                  <input
                    id="rtCustom"
                    type="number"
                    min="0"
                    step="100"
                    value={rtCustom}
                    onChange={(e) => setRtCustom(parseInt(e.target.value) || 0)}
                  />
                </div>
              )}
            </div>

            <div className="row" style={{ marginTop: '6px' }}>
              <div>
                <label htmlFor="fiveMin">5‑min Logging add‑on (₹708 / meter / year)</label>
                <select id="fiveMin" value={fiveMin} onChange={(e) => setFiveMin(e.target.value)}>
                  <option value="0">None</option>
                  <option value="some">Apply to some meters…</option>
                  <option value="all">Apply to all meters</option>
                </select>
              </div>
              {fiveMin === 'some' && (
                <div>
                  <label htmlFor="fiveMinQty">Meters with 5‑min logging</label>
                  <input
                    id="fiveMinQty"
                    type="number"
                    min="1"
                    step="1"
                    value={fiveMinQty}
                    onChange={(e) => setFiveMinQty(parseInt(e.target.value) || 1)}
                  />
                </div>
              )}
            </div>

            <div className="row" style={{ marginTop: '6px' }}>
              <div>
                <label htmlFor="reports">Scheduled PDF/Email reports (₹2,988 / site / year)</label>
                <select id="reports" value={reports} onChange={(e) => setReports(e.target.value)}>
                  <option value="0">None</option>
                  <option value="1">Include</option>
                </select>
              </div>
              <div>
                <label htmlFor="priority">Priority support 24×7 (₹47,988 / site / year)</label>
                <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="0">None</option>
                  <option value="1">Include</option>
                </select>
              </div>
            </div>

            <h2>6) Discounts & Taxes</h2>
            <div className="row">
              <div>
                <label htmlFor="discount">Promo discount (%)</label>
                <input
                  id="discount"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={discount}
                  onChange={(e) => setDiscount(parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="inline" style={{ marginTop: '34px' }}>
                <input
                  id="gst"
                  type="checkbox"
                  checked={gst}
                  onChange={(e) => setGst(e.target.checked)}
                />
                <label htmlFor="gst" style={{ margin: 0 }}>Add GST 18%</label>
              </div>
            </div>

            <div style={{ marginTop: '14px', display: 'flex', gap: '10px' }}>
              <button className="btn" onClick={resetForm}>Reset</button>
              <button className="btn primary" onClick={recalc}>Recalculate</button>
              <button className="btn primary" onClick={() => setShowEmailPopup(true)} style={{ background: 'linear-gradient(90deg, #0ea5e9, #0284c7)' }}>
                📧 Email Quote
              </button>
            </div>
          </div>

          {/* RIGHT: SUMMARY */}
          <div className="card">
            <h2>Estimate Summary</h2>
            <div className="kpi"><span>Meters</span><b>{summary.meters}</b></div>
            <div className="kpi"><span>Platform subtotal</span><b>{summary.platform}</b></div>
            <div className="kpi"><span>Hardware (Gateways × ₹5,800)</span><b>{summary.hw}</b></div>
            <div className="kpi"><span>SIMs (× ₹1,100)</span><b>{summary.sim}</b></div>
            <div className="kpi"><span>Installation</span><b>{summary.install}</b></div>
            <div className="kpi"><span>SCADA design</span><b>{summary.scada}</b></div>
            <div className="kpi"><span>SLD design</span><b>{summary.sld}</b></div>
            <div className="kpi"><span>Realtime mail alerts</span><b>{summary.rt}</b></div>
            <div className="kpi"><span>5‑min logging (annualized)</span><b>{summary.five}</b></div>
            <div className="kpi"><span>Reports (annualized)</span><b>{summary.reports}</b></div>
            <div className="kpi"><span>Priority support (annualized)</span><b>{summary.priority}</b></div>
            <div className="kpi"><span>Discount</span><b>{summary.discount}</b></div>
            <div className="kpi"><span>GST (if applied)</span><b>{summary.gst}</b></div>
            <div className="kpi"><span className="total">Grand Total (Annual)</span><span className="total">{summary.total}</span></div>
            <div className="muted footer">Annual total: <span className="accent">{summary.monthly}</span></div>
          </div>
        </div>
      </div>

      <EmailQuotePopup
        isOpen={showEmailPopup}
        onClose={() => setShowEmailPopup(false)}
        quoteSummary={summary}
        calculatorType="Existing Calculator"
      />
    </div>
  )
}

