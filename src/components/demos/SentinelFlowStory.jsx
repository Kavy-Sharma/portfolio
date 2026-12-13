import React, { useState, useEffect, useRef } from 'react';
import { StorySection } from '../StoryLayout';
import StoryBrief from '../StoryBrief';
import { prefersReducedMotion } from '../../utils/projectTransitions';

const SCENARIOS = [
  {
    id: 'benign',
    file: 's1_benign.pcap',
    label: 'Quiet baseline',
    traffic: 'HTTP/HTTPS, DNS, SSH, ICMP enterprise background mix',
    rule: 'None — baseline traffic within thresholds',
    mlScore: 'Normal baseline (calibrated at 1% target FPR)',
    fusion: 'No attack injected (Note: raised 2 FP in full benchmark)',
    packets: [
      'TCP · ACK   192.168.1.45 -> 10.0.0.5:443   normal',
      'UDP · DNS   10.0.0.5 -> 1.1.1.1:53         normal',
      'ICMP · ECHO 192.168.1.12 -> 10.0.0.1       normal'
    ],
    alert: false
  },
  {
    id: 'port_scan',
    file: 's2_port_scan.pcap',
    label: 'Port scan',
    traffic: 'Fast SYN probe across many destination ports from one source',
    rule: 'Port Scan signature triggered (rules.py)',
    mlScore: 'High z-score deviation on unique destination port count',
    fusion: 'Hybrid alert escalated · mapped to MITRE ATT&CK',
    packets: [
      'TCP · SYN   192.168.1.189 -> 10.0.0.5:22   probe',
      'TCP · SYN   192.168.1.189 -> 10.0.0.5:23   probe',
      'TCP · SYN   192.168.1.189 -> 10.0.0.5:80   probe'
    ],
    alert: true
  },
  {
    id: 'syn_flood',
    file: 's3_syn_flood.pcap',
    label: 'SYN flood',
    traffic: 'High-rate half-open TCP SYN packets targeting service port',
    rule: 'SYN Flood signature triggered (rules.py)',
    mlScore: 'High z-score deviation on SYN packet rate & ratio',
    fusion: 'Hybrid alert escalated · mapped to MITRE ATT&CK',
    packets: [
      'TCP · SYN   192.168.1.210 -> 10.0.0.5:80   flood',
      'TCP · SYN   192.168.1.210 -> 10.0.0.5:80   flood',
      'TCP · SYN   192.168.1.210 -> 10.0.0.5:80   flood'
    ],
    alert: true
  },
  {
    id: 'udp_flood',
    file: 's3_udp_flood.pcap',
    label: 'UDP flood',
    traffic: 'Sustained high-volume UDP packet burst',
    rule: 'UDP Flood signature triggered (rules.py)',
    mlScore: 'High z-score deviation on UDP packet volume',
    fusion: 'Hybrid alert escalated · mapped to MITRE ATT&CK',
    packets: [
      'UDP · DAT   192.168.1.215 -> 10.0.0.5:53   flood',
      'UDP · DAT   192.168.1.215 -> 10.0.0.5:53   flood',
      'UDP · DAT   192.168.1.215 -> 10.0.0.5:53   flood'
    ],
    alert: true
  },
  {
    id: 'ssh_brute',
    file: 's4_ssh_brute_force.pcap',
    label: 'SSH brute force',
    traffic: 'Repeated connection attempts to port 22 from one source',
    rule: 'SSH Brute Force signature triggered (rules.py)',
    mlScore: 'High z-score deviation on port 22 connection rate',
    fusion: 'Hybrid alert escalated · mapped to MITRE ATT&CK',
    packets: [
      'TCP · SYN   192.168.1.140 -> 10.0.0.5:22   attempt',
      'TCP · SYN   192.168.1.140 -> 10.0.0.5:22   attempt',
      'TCP · SYN   192.168.1.140 -> 10.0.0.5:22   attempt'
    ],
    alert: true
  },
  {
    id: 'arp_spoof',
    file: 's4_arp_spoof.pcap',
    label: 'ARP spoofing',
    traffic: 'Gateway ARP reply impersonation (MitM)',
    rule: 'ARP Spoofing signature triggered (rules.py)',
    mlScore: 'Anomaly deviation on ARP reply behaviour',
    fusion: 'Hybrid alert escalated · mapped to MITRE ATT&CK',
    packets: [
      'ARP · REPLY 10.0.0.1 is-at aa:bb:cc:11:22:33  spoof',
      'ARP · REPLY 10.0.0.1 is-at aa:bb:cc:11:22:33  spoof',
      'ARP · REPLY 10.0.0.1 is-at aa:bb:cc:11:22:33  spoof'
    ],
    alert: true
  }
];

export default function SentinelFlowStory() {
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [tick, setTick] = useState(0);
  const [mode, setMode] = useState('hybrid');
  const timerRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    timerRef.current = setInterval(() => {
      setTick((t) => (t + 1) % 3);
    }, 1100);
    return () => clearInterval(timerRef.current);
  }, [selectedIdx]);

  const sc = SCENARIOS[selectedIdx];

  return (
    <>
      {/* Intro */}
      <StorySection chapter="Quiet traffic" num="SentinelFlow" className="story-intro">
        <h1>The night the network got noisy</h1>
        <p className="story-lede">
          I built an offline intrusion detector that reads packet captures, watches 5-second windows, and explains why an alert fired.
        </p>
        <StoryBrief
          problem="Signature rules miss novel anomalies while black-box ML detectors fail to explain why a flow was flagged."
          architecture="Offline PCAP parser + 5-second per-source flow windowing pairing deterministic rules with unsupervised Isolation Forest and MITRE ATT&CK mapping."
          proof="Evaluated across baseline, port-scan, SYN-flood, brute-force, and C2-style captures with calibrated 1% target false-positive thresholds."
        />
      </StorySection>

      {/* Chapter 1: Quiet traffic -> attack starts */}
      <StorySection chapter="An attack starts" num="Chapter 1">
        <h2>From quiet baseline to noisy capture</h2>
        <p>
          <code>parser.py</code> reads PCAP files offline without raw sockets or root permissions.{' '}
          <code>features.py</code> groups packets into bidirectional flows and 5-second per-source windows.
        </p>
        <p>Pick a synthetic scenario below (illustrative packet stream matching the README scenarios):</p>

        <div className="row story-stage" role="group" aria-label="PCAP scenarios">
          {SCENARIOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="btn"
              aria-pressed={selectedIdx === idx}
              onClick={() => {
                setSelectedIdx(idx);
                setTick(0);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="card story-stage">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: '10px' }}>
            <span className="mono" style={{ color: 'var(--ac)' }}>
              {sc.file}
            </span>
            <span className="mono mu">5-second window</span>
          </div>
          <p className="mu" style={{ marginBottom: '12px' }}>
            {sc.traffic}
          </p>
          <pre className="story-pre" style={{ marginTop: 0 }}>
            {sc.packets.map((line, i) => (
              <div
                key={i}
                style={{
                  opacity: i === tick ? 1 : 0.6,
                  color: i === tick && sc.alert ? 'var(--h2)' : undefined
                }}
              >
                {i === tick ? '▶ ' : '  '}
                {line}
              </div>
            ))}
          </pre>
        </div>
      </StorySection>

      {/* Chapter 2: Rules fire */}
      <StorySection chapter="Rules fire" num="Chapter 2">
        <h2>First line: deterministic rules</h2>
        <p>
          <code>rules.py</code> checks known attack signatures against thresholds defined in{' '}
          <code>config/default.yaml</code>: port scans, SYN floods, UDP floods, SSH brute force, and ARP spoofing.
        </p>
        <div className="card story-stage">
          <span className="mono mu">RULE ENGINE ({sc.file})</span>
          <p style={{ marginTop: '8px', fontWeight: 600, color: sc.alert ? 'var(--bad)' : 'var(--ok)' }}>
            {sc.rule}
          </p>
        </div>
      </StorySection>

      {/* Chapter 3: Isolation Forest */}
      <StorySection chapter="Isolation Forest" num="Chapter 3">
        <h2>Second line: Isolation Forest baseline</h2>
        <p>
          Rules miss traffic that sits slightly under a threshold. <code>ml.py</code> trains an unsupervised Isolation Forest strictly on benign baseline traffic (<code>s1_benign.pcap</code>, calibrated at a 1% target false-positive rate) and ranks anomalous features by z-score deviation.
        </p>
        <div className="card story-stage">
          <span className="mono mu">ML ANOMALY MODEL ({sc.file})</span>
          <p style={{ marginTop: '8px', fontWeight: 600 }}>{sc.mlScore}</p>
        </div>
      </StorySection>

      {/* Chapter 4: Fusion & MITRE mapping */}
      <StorySection chapter="MITRE mapping" num="Chapter 4">
        <h2>Fusion, MITRE ATT&amp;CK mapping, and reports</h2>
        <p>
          <code>fusion.py</code> correlates rule hits with anomaly scores, attaches MITRE ATT&amp;CK technique mapping, and exports <code>alerts.json</code>, <code>alerts.csv</code>, and <code>incident_report.html</code> for triage in the Streamlit dashboard.
        </p>

        <div className="row story-stage" role="group" aria-label="Detection mode">
          {[
            ['hybrid', 'Hybrid (default)'],
            ['rules', 'Rules only'],
            ['ml', 'ML only']
          ].map(([m, label]) => (
            <button
              key={m}
              type="button"
              className="btn"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="card story-stage">
          <span className="mono mu">
            sentinelflow.cli detect {sc.file} --mode {mode}
          </span>
          <p style={{ marginTop: '8px' }}>
            {mode === 'hybrid'
              ? sc.fusion
              : mode === 'rules'
              ? sc.rule
              : sc.mlScore}
          </p>
        </div>
      </StorySection>

      {/* Chapter 5: Limits */}
      <StorySection chapter="Limits" num="Chapter 5">
        <h2>What held, and where it is weak</h2>
        <p>
          Evaluated across 10 synthetic captures (benign, port scan, slow scan, SYN flood, spoofed SYN flood, UDP flood, ARP spoof, SSH brute force, distributed slow scan, and flash crowd).
        </p>

        <div className="story-three">
          <div className="card">
            <div className="story-big">8/8</div>
            attack captures detected (100% incident-level recall, 80% precision).
          </div>
          <div className="card">
            <div className="story-big">2 FP</div>
            false alarms on harmless captures (<code>s1_benign</code> and <code>s5_flash_crowd</code>).
          </div>
          <div className="card">
            <div className="story-big">0.43%</div>
            5-second window-level recall (28.95% window precision). This is a known limitation I am working on.
          </div>
        </div>

        <figure className="story-stage">
          <img
            src="/a/sent.webp"
            alt="Real terminal output of sentinelflow.cli evaluate"
            loading="lazy"
          />
          <figcaption>
            Real terminal output: <code>python -m sentinelflow.cli evaluate --pcaps-dir data/pcaps --mode hybrid</code> (40 automated tests pass in <code>pytest</code>).
          </figcaption>
        </figure>

        <p style={{ marginTop: '16px' }}>
          <a
            href="https://github.com/Kavy-Sharma/SentinelFlow"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--ac)' }}
          >
            Read the code &#x2197;
          </a>
        </p>
      </StorySection>
    </>
  );
}
