import React, { useState } from 'react';
import { StorySection } from '../StoryLayout';
import StoryBrief from '../StoryBrief';

const STAGES = [
  {
    key: 'scope',
    label: '1. Scope',
    title: 'Define boundaries before sending a packet',
    summary:
      'Confirm in-scope IP ranges, web origins, maintenance windows, and out-of-bounds systems.',
    exampleTitle: 'Example Corp · Engagement Brief (Fictional)',
    exampleLines: [
      'In scope: 203.0.113.0/24 (edge & gateway), portal.example.internal',
      'Devices: FortiGate perimeter firewall, MikroTik branch router',
      'Excluded: third-party payment processor, production payroll DB',
      'Goal: Network VAPT, firewall & CIS configuration review, web app test'
    ]
  },
  {
    key: 'recon',
    label: '2. Recon',
    title: 'Map what is actually exposed',
    summary:
      'Enumerate live hosts, open ports, running services, and reachable web endpoints with Nmap and Burp Suite.',
    exampleTitle: 'Example Corp · Recon Snapshot (Fictional)',
    exampleLines: [
      '$ nmap -sV -sC -Pn 203.0.113.10',
      '22/tcp   open  ssh      OpenSSH',
      '23/tcp   open  telnet   management interface exposed',
      '443/tcp  open  https    portal.example.internal'
    ]
  },
  {
    key: 'find',
    label: '3. Find',
    title: 'Combine automated scans with manual checks',
    summary:
      'Run Nessus vulnerability scans, inspect firewall and CIS baselines, and proxy web requests through Burp Suite.',
    exampleTitle: 'Example Corp · Candidate Issues (Fictional)',
    exampleLines: [
      '[Firewall] Admin UI reachable outside management subnet (FW-01)',
      '[Firewall] Legacy Telnet/FTP enabled; SNMP v1/v2c still active (FW-03, FW-06)',
      '[Web App] Search filter concatenates input into query; missing role check on /api/export'
    ]
  },
  {
    key: 'prove',
    label: '4. Prove',
    title: 'Verify exploitability with minimal impact',
    summary:
      'Confirm each finding is real—not a scanner false positive—without altering data or disrupting availability.',
    exampleTitle: 'Example Corp · Safe Validation (Fictional)',
    exampleLines: [
      'SQLi: Read benign database version string via UNION test — no table dumps',
      'XSS: Rendered harmless marker in isolated test session — no session hijacking',
      'Access Control: Requested dummy record ID as low-privilege test user'
    ]
  },
  {
    key: 'report',
    label: '5. Report',
    title: 'Write clear evidence, risk ratings, and fixes',
    summary:
      'Package reproduction steps, screenshots, severity ratings, and concrete remediation guidance.',
    exampleTitle: 'Example Corp · Report Structure (Fictional)',
    exampleLines: [
      'Executive summary: risk overview for management',
      'Technical findings: affected asset, CVSS/risk rating, PoC evidence',
      'Firewall & CIS sheet: pass/fail checklist with exact config changes'
    ]
  },
  {
    key: 'present',
    label: '6. Present',
    title: 'Walk the client through what to fix first',
    summary:
      'Handle client communication directly—explaining impact, answering questions, and prioritizing remediation.',
    exampleTitle: 'Example Corp · Remediation Priority (Fictional)',
    exampleLines: [
      'Priority 1 (Immediate): Restrict firewall admin UI & disable Telnet/FTP',
      'Priority 2 (Short-term): Parameterize SQL queries & enforce server-side authz',
      'Priority 3 (Hardening): Upgrade SNMPv1/v2c to SNMPv3 with authPriv'
    ]
  }
];

const FIREWALL_CHECKS = [
  {
    id: 'FW-01',
    check: 'Admin access limited to trusted addresses',
    status: 'Non-compliant',
    fix: 'Restrict management to the admin subnet'
  },
  {
    id: 'FW-02',
    check: 'Default admin account renamed',
    status: 'Compliant',
    fix: 'Keep it'
  },
  {
    id: 'FW-03',
    check: 'Unused services disabled',
    status: 'Non-compliant',
    fix: 'Turn off Telnet and FTP'
  },
  {
    id: 'FW-04',
    check: 'Outbound egress filtering enabled',
    status: 'Compliant',
    fix: 'Block unauthorized outbound ports'
  },
  {
    id: 'FW-05',
    check: 'NTP server synchronized',
    status: 'Compliant',
    fix: 'Maintain reliable audit timestamps'
  },
  {
    id: 'FW-06',
    check: 'SNMP v1/v2c community strings replaced',
    status: 'Non-compliant',
    fix: 'Upgrade to SNMPv3 with auth and priv'
  }
];

const REMEDIATION_DIFFS = [
  {
    key: 'sqli',
    label: 'Search Query (SQLi)',
    vulnTitle: 'Before · Concatenated input',
    vulnCode: `query = "SELECT id, name FROM assets WHERE name LIKE '%" + q + "%'"\ncursor.execute(query)`,
    vulnNote: "Unescaped input lets `' UNION SELECT version(), ...--` alter the query.",
    fixTitle: 'After · Parameterized query',
    fixCode: `query = "SELECT id, name FROM assets WHERE name LIKE %s"\ncursor.execute(query, (f"%{q}%",))`,
    fixNote: 'Driver binds user input strictly as data—SQL structure cannot change.'
  },
  {
    key: 'fw',
    label: 'Firewall Admin UI',
    vulnTitle: 'Before · Exposed management port',
    vulnCode: `config system interface\n  edit "wan1"\n    set allowaccess https ssh telnet`,
    vulnNote: 'Management UI & legacy Telnet reachable from untrusted public subnets.',
    fixTitle: 'After · Trusted-host & HTTPS only',
    fixCode: `config system interface\n  edit "wan1"\n    set allowaccess https\n    set trusthost1 10.20.0.0 255.255.255.0`,
    fixNote: 'Disables Telnet/SSH on WAN and restricts HTTPS admin to the management VLAN.'
  }
];

export default function TechDefenceStory() {
  const [stageIndex, setStageIndex] = useState(0);
  const [fwFilter, setFwFilter] = useState('all');
  const [diffIdx, setDiffIdx] = useState(0);
  const [diffMode, setDiffMode] = useState('both');

  const activeStage = STAGES[stageIndex];
  const visibleChecks =
    fwFilter === 'non-compliant'
      ? FIREWALL_CHECKS.filter((row) => row.status === 'Non-compliant')
      : FIREWALL_CHECKS;

  return (
    <>
      <StorySection chapter="Scope" num="TechDefence · Jun–Jul 2026" className="story-intro">
        <h1>What a test actually looks like</h1>
        <p className="story-lede">
          VAPT intern at TechDefence in Ahmedabad (June–July 2026), working across 20+ client
          environments in finance, startups, and other sectors. Client details are confidential,
          so every example below is fictional (&ldquo;Example Corp&rdquo;).
        </p>
        <StoryBrief
          problem="External web apps and perimeter firewalls often expose misconfigurations, legacy services, and authorization gaps."
          architecture="6-stage VAPT lifecycle (Scope → Recon → Find → Prove → Report → Present) combining Burp Suite, Nmap, Nessus, Kali Linux, and CIS/firewall reviews."
          proof="Tested 20+ client environments across finance and startups; validated SQLi, XSS, IDOR, and firewall issues with non-destructive PoCs and client walkthroughs."
        />

        <div className="story-stage">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            {STAGES.map((stage, idx) => (
              <button
                key={stage.key}
                type="button"
                className="btn"
                style={{ padding: '7px 14px', fontSize: '13px' }}
                aria-pressed={idx === stageIndex}
                onClick={() => setStageIndex(idx)}
              >
                {stage.label}
              </button>
            ))}
          </div>

          <div className="story-two" style={{ alignItems: 'start' }}>
            <div>
              <h3 style={{ marginTop: 0 }}>{activeStage.title}</h3>
              <p className="story-why">{activeStage.summary}</p>
            </div>
            <div className="story-pre" aria-label={activeStage.exampleTitle}>
              <div style={{ fontWeight: 700, marginBottom: '8px', opacity: 0.85 }}>
                {activeStage.exampleTitle}
              </div>
              {activeStage.exampleLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Recon & Find" num="Chapter 1">
        <h2>Four layers of an engagement</h2>
        <p className="story-why">
          Instead of running a single scanner and handing over a PDF, each assessment combined
          network scanning, manual web testing, and configuration reviews.
        </p>

        <div className="story-two">
          <div className="card">
            <h3>Network VAPT</h3>
            <p className="story-why">
              Mapped hosts, ports, and exposed services using <code>Nmap</code> and{' '}
              <code>Nessus</code>, then filtered out false positives before documenting risks.
            </p>
          </div>
          <div className="card">
            <h3>Web Application Testing</h3>
            <p className="story-why">
              Inspected requests and responses with <code>Burp Suite</code> and{' '}
              <code>Kali Linux</code> to uncover SQL injection, XSS, and access-control weaknesses.
            </p>
          </div>
          <div className="card">
            <h3>Firewall Configuration Reviews</h3>
            <p className="story-why">
              Reviewed <code>FortiGate</code> and <code>MikroTik</code> rulebases against
              CIS-style checklists for exposed management ports, legacy protocols, and weak SNMP.
            </p>
          </div>
          <div className="card">
            <h3>Network Architecture &amp; CIS Reviews</h3>
            <p className="story-why">
              Evaluated segmentation, trust boundaries, and baseline hardening across client
              environments in finance, startups, and other sectors.
            </p>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Prove" num="Chapter 2">
        <h2>Proving risk without breaking production</h2>
        <p className="story-why">
          A scanner alert is only a hypothesis. During validation, the goal is minimal, repeatable
          proof that confirms real impact while keeping client systems safe.
        </p>

        <div className="story-three">
          <div className="card">
            <h3>SQL Injection</h3>
            <p className="story-why">
              Fictional check: test whether user input alters query structure using a harmless
              version or boolean probe rather than dumping sensitive tables.
            </p>
          </div>
          <div className="card">
            <h3>Cross-Site Scripting</h3>
            <p className="story-why">
              Fictional check: verify unescaped reflection or stored script execution in a
              controlled test account with a benign marker.
            </p>
          </div>
          <div className="card">
            <h3>Access Control</h3>
            <p className="story-why">
              Fictional check: replay a privileged endpoint or record ID from a low-privilege test
              session in Burp Suite to confirm missing server-side checks.
            </p>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Report & Present" num="Chapter 3">
        <h2>Fictional sample report: Example Corp</h2>
        <p className="story-why">
          Every engagement ended with a technical report—evidence, risk ratings, and remediation
          guidance—followed by direct client communication to walk through fixes. Below is a
          fictional firewall review sheet for &ldquo;Example Corp&rdquo; (no real client data).
        </p>

        <div className="story-stage">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginBottom: '14px'
            }}
          >
            <strong>Firewall Configuration Review (Fictional)</strong>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn"
                style={{ padding: '6px 13px', fontSize: '13px' }}
                aria-pressed={fwFilter === 'all'}
                onClick={() => setFwFilter('all')}
              >
                All ({FIREWALL_CHECKS.length})
              </button>
              <button
                type="button"
                className="btn"
                style={{ padding: '6px 13px', fontSize: '13px' }}
                aria-pressed={fwFilter === 'non-compliant'}
                onClick={() => setFwFilter('non-compliant')}
              >
                Non-compliant ({FIREWALL_CHECKS.filter((r) => r.status === 'Non-compliant').length})
              </button>
            </div>
          </div>

          <div className="panel scroll" style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Check</th>
                  <th>Status</th>
                  <th>Fix</th>
                </tr>
              </thead>
              <tbody>
                {visibleChecks.map((row) => {
                  const compliant = row.status === 'Compliant';
                  return (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.check}</td>
                      <td>
                        <span
                          style={{
                            color: compliant ? '#2fb36f' : '#e0503c',
                            fontWeight: 600
                          }}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td>{row.fix}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Fix diff" num="Chapter 4">
        <h2>From finding to exact fix</h2>
        <p className="story-why">
          Reporting a bug is only half the engagement. Every finding shipped with the exact
          configuration or query change needed to close it (fictional Example Corp samples):
        </p>

        <div className="story-stage">
          <div className="td-diff-controls">
            <div className="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
              {REMEDIATION_DIFFS.map((d, idx) => (
                <button
                  key={d.key}
                  type="button"
                  className="btn"
                  style={{ padding: '6px 13px', fontSize: '13px' }}
                  aria-pressed={diffIdx === idx}
                  onClick={() => setDiffIdx(idx)}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="row" style={{ gap: '6px', flexWrap: 'wrap' }}>
              {[
                ['both', 'Side by side'],
                ['vuln', 'Vulnerable'],
                ['fix', 'Hardened']
              ].map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  className="chip"
                  aria-pressed={diffMode === m}
                  onClick={() => setDiffMode(m)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const active = REMEDIATION_DIFFS[diffIdx];
            return (
              <div className={`td-diff-grid ${diffMode === 'both' ? 'two' : 'one'}`}>
                {diffMode !== 'fix' && (
                  <div className="card td-diff-card vuln">
                    <span className="mono td-diff-tag vuln">{active.vulnTitle}</span>
                    <pre className="td-diff-pre"><code>{active.vulnCode}</code></pre>
                    <p>{active.vulnNote}</p>
                  </div>
                )}
                {diffMode !== 'vuln' && (
                  <div className="card td-diff-card fix">
                    <span className="mono td-diff-tag fix">{active.fixTitle}</span>
                    <pre className="td-diff-pre"><code>{active.fixCode}</code></pre>
                    <p>{active.fixNote}</p>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </StorySection>
    </>
  );
}
