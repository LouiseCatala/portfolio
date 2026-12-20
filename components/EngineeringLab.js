"use client"

import { useEffect, useState } from "react"
import LabScene3D from "@/components/LabScene3D"

const gateNames = ["AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR"]
const baseNames = ["Binary", "Octal", "Decimal", "Hexadecimal"]
const baseValues = { Binary: 2, Octal: 8, Decimal: 10, Hexadecimal: 16 }

function gateOutput(gate, a, b) {
  if (gate === "AND") return Number(Boolean(a && b))
  if (gate === "OR") return Number(Boolean(a || b))
  if (gate === "NOT") return Number(!a)
  if (gate === "NAND") return Number(!(a && b))
  if (gate === "NOR") return Number(!(a || b))
  if (gate === "XOR") return Number(a !== b)
  return Number(a === b)
}

function Tool({ id, number, title, description, objective, complete, children }) {
  return <section id={id} className="playground-tool" aria-labelledby={`${id}-title`}>
    <div className="playground-tool-heading"><div className="playground-tool-title"><h2 id={`${id}-title`}>{title}</h2></div><p className="muted">{description}</p></div>
    <div className="lab-objective" role="status"><span className="lab-objective-label">TRY THIS</span><span>{objective}</span>{complete && <strong className="is-complete">DONE</strong>}</div>
    {children}
  </section>
}

function LogicTool() {
  const [gate, setGate] = useState("AND")
  const [a, setA] = useState(0)
  const [b, setB] = useState(0)
  const output = gateOutput(gate, a, b)
  const rows = gate === "NOT" ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]]

  return <Tool id="logic" number="01" title="Logic gates" description="Switch A or B to see what changes." objective="Set the output to 1." complete={output === 1}>
    <div className="playground-workbench">
      <div className="playground-stage lab-3d-stage"><LabScene3D mode="logic" gate={gate} a={a} b={b} output={output} label={`${gate} gate: input A ${a}, input B ${b}, output ${output}`} onInteract={action => { if (action === "toggle-a") setA(value => value ^ 1); if (action === "toggle-b") setB(value => value ^ 1) }} /></div>
      <div className="playground-controls"><label>Gate<select value={gate} onChange={event => setGate(event.target.value)}>{gateNames.map(name => <option key={name}>{name}</option>)}</select></label><div className="lab-control-pair"><button type="button" className={`lab-switch ${a ? "is-on" : ""}`} onClick={() => setA(a ^ 1)}>A <strong>{a}</strong></button>{gate !== "NOT" && <button type="button" className={`lab-switch ${b ? "is-on" : ""}`} onClick={() => setB(b ^ 1)}>B <strong>{b}</strong></button>}</div><button type="button" className="playground-secondary" onClick={() => { setGate("AND"); setA(0); setB(0) }}>Reset</button></div>
    </div>
    <div className="playground-truth"><span className="eyebrow">OUTPUT TABLE</span><table><thead><tr><th>A</th>{gate !== "NOT" && <th>B</th>}<th>OUTPUT</th></tr></thead><tbody>{rows.map(([x, y]) => <tr key={`${x}${y}`} className={x === a && (gate === "NOT" || y === b) ? "is-current" : ""}><td>{x}</td>{gate !== "NOT" && <td>{y}</td>}<td>{gateOutput(gate, x, y)}</td></tr>)}</tbody></table></div>
  </Tool>
}

function SignalTool() {
  const [wave, setWave] = useState("Sine")
  const [frequency, setFrequency] = useState(100)
  const [amplitude, setAmplitude] = useState(2)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => { setReducedMotion(media.matches); if (media.matches) setPaused(true) }
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  return <Tool id="signals" number="02" title="Signal generator" description="Change the wave, frequency, and amplitude." objective="Try 170 Hz and 1.5 V." complete={frequency === 170 && amplitude === 1.5}>
    <div className="playground-workbench"><div className="playground-stage lab-signal-display"><div className="lab-display-top"><span>SIGNAL GRAPH</span><span>{wave.toUpperCase()}</span></div><LabScene3D mode="signal" wave={wave} frequency={frequency} amplitude={amplitude} paused={paused || reducedMotion} label={`${wave} waveform graph at ${frequency} hertz and ${amplitude} volts amplitude`} /><div className="lab-display-bottom"><span>0 MS</span><span>20 MS</span></div></div><div className="playground-controls">
      <label>Wave<select value={wave} onChange={event => setWave(event.target.value)}>{["Sine", "Square", "Triangle", "Sawtooth"].map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Frequency <output>{frequency} Hz</output><input type="range" min="10" max="500" step="10" value={frequency} onChange={event => setFrequency(Number(event.target.value))} /></label>
      <label>Amplitude <output>{amplitude.toFixed(1)} V</output><input type="range" min="0.2" max="5" step="0.1" value={amplitude} onChange={event => setAmplitude(Number(event.target.value))} /></label>
      <div className="playground-buttons"><button type="button" className="playground-secondary" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button><button type="button" className="playground-secondary" onClick={() => { setWave("Sine"); setFrequency(100); setAmplitude(2) }}>Reset</button></div>
    </div></div>
  </Tool>
}

function NumberTool() {
  const [base, setBase] = useState("Decimal")
  const [value, setValue] = useState("24")
  const valid = { Binary: /^[01]+$/, Octal: /^[0-7]+$/, Decimal: /^\d+$/, Hexadecimal: /^[\da-f]+$/i }[base].test(value.trim())
  let number = null
  if (valid) {
    try { number = BigInt(({ Binary: "0b", Octal: "0o", Decimal: "", Hexadecimal: "0x" })[base] + value.trim()) } catch {}
  }
  const chooseBase = name => {
    if (number !== null) setValue(number.toString(baseValues[name]).toUpperCase())
    setBase(name)
  }
  return <Tool id="numbers" number="03" title="Number converter" description="Convert a value between four number bases." objective="Convert 255 from decimal." complete={base === "Decimal" && number === 255n}>
    <div className="playground-workbench"><div className="playground-stage lab-number-display"><div className="lab-display-top"><span>NUMBER CONVERTER</span><span>LIVE</span></div><div className="lab-number-board" aria-live="polite">{baseNames.map(name => <button key={name} type="button" className={base === name ? "is-source" : ""} aria-pressed={base === name} aria-label={`Use ${name} as input base`} onClick={() => chooseBase(name)}><span>{name.toUpperCase()} <small>BASE {baseValues[name]}</small></span><output>{number === null ? "—" : number.toString(baseValues[name]).toUpperCase()}</output></button>)}</div>{number === null && <p className="lab-number-error" role="status">Enter a valid {base.toLowerCase()} number.</p>}</div><div className="playground-controls"><label>Input base<select value={base} onChange={event => chooseBase(event.target.value)}>{baseNames.map(name => <option key={name}>{name}</option>)}</select></label><label>Value<input value={value} onChange={event => setValue(event.target.value)} spellCheck={false} /></label><p className="playground-note">Choose a base and enter a whole number.</p></div></div>
  </Tool>
}

function OhmsTool() {
  const [unknown, setUnknown] = useState("Current")
  const [first, setFirst] = useState("5")
  const [second, setSecond] = useState("220")
  const labels = unknown === "Current" ? ["Voltage (V)", "Resistance (Ω)"] : unknown === "Voltage" ? ["Current (A)", "Resistance (Ω)"] : ["Voltage (V)", "Current (A)"]
  const x = Number(first)
  const y = Number(second)
  const valid = first !== "" && second !== "" && Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y > 0
  const volts = unknown === "Voltage" ? x * y : x
  const amps = unknown === "Current" ? x / y : unknown === "Voltage" ? x : y
  const ohms = unknown === "Resistance" ? x / y : y
  const result = unknown === "Current" ? amps : unknown === "Voltage" ? volts : ohms
  const unit = unknown === "Current" ? "A" : unknown === "Voltage" ? "V" : "Ω"
  return <Tool id="ohms-law" number="04" title="Ohm’s law" description="Enter two values to find the third." objective="Find current with the inputs." complete={valid && unknown === "Current" && Math.abs(result - .02) < .000001}>
    <div className="playground-workbench playground-calculator"><div className="playground-stage lab-ohm-display"><div className="lab-display-top"><span>CIRCUIT</span><span>V = I × R</span></div><svg className="lab-circuit-diagram" viewBox="0 0 680 300" role="img" aria-label="Series circuit with voltage source, resistor, and current meter"><path className="lab-circuit-wire" d="M130 108 V75 H278 M422 75 H550 V108 M550 192 V225 H130 V192" /><circle className="lab-circuit-part" cx="130" cy="150" r="42" /><text x="130" y="161" textAnchor="middle">V</text><path className="lab-circuit-part" d="M278 75 h14 l10 17 16 -34 16 34 16 -34 16 34 16 -34 16 34 10 -17 h14" /><circle className="lab-circuit-part" cx="550" cy="150" r="42" /><text x="550" y="161" textAnchor="middle">A</text><text className="lab-circuit-caption" x="130" y="265" textAnchor="middle">{valid ? `${Number(volts.toPrecision(4))} V` : "VOLTAGE"}</text><text className="lab-circuit-caption" x="340" y="138" textAnchor="middle">{valid ? `${Number(ohms.toPrecision(4))} Ω` : "RESISTANCE"}</text><text className="lab-circuit-caption" x="550" y="265" textAnchor="middle">{valid ? `${Number((amps * 1000).toPrecision(4))} mA` : "CURRENT"}</text></svg><div className="lab-ohm-result"><span>CALCULATED {unknown.toUpperCase()}</span><strong>{valid ? `${Number(result.toPrecision(5))} ${unit}` : "—"}</strong><small>{valid ? `POWER ${Number((volts * amps).toPrecision(5))} W` : "Enter two valid values."}</small></div></div><div className="playground-controls"><label>Calculate<select value={unknown} onChange={event => { const next = event.target.value; setUnknown(next); setFirst(next === "Voltage" ? "0.02" : "5"); setSecond(next === "Resistance" ? "0.02" : "220") }}>{["Current", "Voltage", "Resistance"].map(name => <option key={name}>{name}</option>)}</select></label><label>{labels[0]}<input type="number" min="0" step="any" value={first} onChange={event => setFirst(event.target.value)} /></label><label>{labels[1]}<input type="number" min="0" step="any" value={second} onChange={event => setSecond(event.target.value)} /></label></div></div>
  </Tool>
}

function LedTool() {
  const [voltage, setVoltage] = useState(5)
  const [resistance, setResistance] = useState(220)
  const [on, setOn] = useState(false)
  const current = on ? Math.max(0, (voltage - 2) / resistance * 1000) : 0
  return <Tool id="led-circuit" number="05" title="LED circuit" description="Adjust voltage and resistance to change LED current." objective="Light the LED at 20 mA or less." complete={current > 0 && current <= 20}>
    <div className="playground-workbench"><div className="playground-stage lab-3d-stage"><LabScene3D mode="led" voltage={voltage} resistance={resistance} current={current} label={`3D LED circuit at ${voltage.toFixed(1)} volts and ${resistance} ohms; current ${current.toFixed(2)} milliamps`} onInteract={action => { if (action === "toggle-led") setOn(value => !value) }} /><div className="lab-readout"><span>LED CURRENT</span><strong>{current.toFixed(2)} mA</strong><small>{on ? "ON" : "OFF"}</small></div></div><div className="playground-controls"><label>Voltage <output>{voltage.toFixed(1)} V</output><input type="range" min="0" max="12" step="0.1" value={voltage} onChange={event => setVoltage(Number(event.target.value))} /></label><label>Resistor <output>{resistance} Ω</output><input type="range" min="100" max="1000" step="10" value={resistance} onChange={event => setResistance(Number(event.target.value))} /></label><button type="button" className="playground-secondary" aria-pressed={on} onClick={() => setOn(!on)}>LED {on ? "ON" : "OFF"}</button>{current > 20 && <p className="playground-warning">Over 20 mA. Check the LED rating.</p>}</div></div><p className="playground-note">Uses a 2 V LED model. Check the LED rating before building.</p>
  </Tool>
}

export default function EngineeringLab() {
  const [active, setActive] = useState(0)
  const tools = [
    { id: "logic", component: <LogicTool /> },
    { id: "signals", component: <SignalTool /> },
    { id: "numbers", component: <NumberTool /> },
    { id: "ohms-law", component: <OhmsTool /> },
    { id: "led-circuit", component: <LedTool /> }
  ]
  useEffect(() => {
    const selectFromHash = () => {
      const index = ["logic", "signals", "numbers", "ohms-law", "led-circuit"].indexOf(window.location.hash.slice(1))
      setActive(index < 0 ? 0 : index)
    }
    selectFromHash()
    window.addEventListener("hashchange", selectFromHash)
    window.addEventListener("popstate", selectFromHash)
    return () => { window.removeEventListener("hashchange", selectFromHash); window.removeEventListener("popstate", selectFromHash) }
  }, [])
  return <div className="playground-experience">
    <div className="playground-active-panel" key={active}>{tools[active].component}</div>
  </div>
}
