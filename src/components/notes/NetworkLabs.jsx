import React, { useState } from 'react';

export function TcpUdpLab() {
  const [proto, setProto] = useState('tcp');
  const [dropPacket, setDropPacket] = useState(false);
  const [step, setStep] = useState(0);

  const tcpFrames = dropPacket
    ? [
        { dir: 'right', msg: 'SYN (seq=100)', cls: 'ok' },
        { dir: 'left', msg: 'SYN-ACK (seq=500, ack=101)', cls: 'ok' },
        { dir: 'right', msg: 'ACK (ack=501) · Connected', cls: 'ok' },
        { dir: 'right', msg: 'PSH/ACK "GET /" ✖ DROPPED', cls: 'bad' },
        { dir: 'right', msg: 'RETRANSMIT PSH/ACK ✓ ACKed', cls: 'warn' }
      ]
    : [
        { dir: 'right', msg: 'SYN (seq=100)', cls: 'ok' },
        { dir: 'left', msg: 'SYN-ACK (seq=500, ack=101)', cls: 'ok' },
        { dir: 'right', msg: 'ACK (ack=501) · Connected', cls: 'ok' },
        { dir: 'right', msg: 'PSH/ACK "GET /" ✓ ACKed', cls: 'ok' }
      ];

  const udpFrames = dropPacket
    ? [
        { dir: 'right', msg: 'UDP Datagram :53 ✖ DROPPED', cls: 'bad' },
        { dir: 'none', msg: 'No ACK, no retransmit (silent timeout)', cls: 'warn' }
      ]
    : [
        { dir: 'right', msg: 'UDP Datagram :53 (0 handshake)', cls: 'ok' },
        { dir: 'left', msg: 'UDP DNS Response (93.184.216.34)', cls: 'ok' }
      ];

  const frames = proto === 'tcp' ? tcpFrames : udpFrames;
  const visible = frames.slice(0, Math.min(step + 1, frames.length));

  return (
    <div className="vuln-dm" role="region" aria-label="TCP vs UDP Packet Exchange Diagram">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Client ↔ Server Packet Diagram</span>
        <div className="vuln-sw" role="group" aria-label="Transport protocol">
          <button type="button" className={proto === 'tcp' ? 'on' : ''} onClick={() => { setProto('tcp'); setStep(0); }}>
            TCP (Reliable)
          </button>
          <button type="button" className={proto === 'udp' ? 'on' : ''} onClick={() => { setProto('udp'); setStep(0); }}>
            UDP (Fire &amp; Forget)
          </button>
        </div>
      </div>

      <div className="vuln-row">
        <button
          type="button"
          className="vuln-btn vuln-btn-accent"
          onClick={() => setStep((s) => (s + 1 < frames.length ? s + 1 : 0))}
        >
          {step + 1 < frames.length ? 'Send next packet →' : 'Restart handshake'}
        </button>
        <button
          type="button"
          className={`vuln-btn ${dropPacket ? 'vuln-btn-accent' : ''}`}
          onClick={() => { setDropPacket((v) => !v); setStep(0); }}
        >
          {dropPacket ? 'Packet loss: ON' : 'Simulate packet loss'}
        </button>
        <span className="vuln-hint">
          Nmap: {proto === 'tcp' ? '-sS (SYN scan)' : '-sU (open|filtered)'}
        </span>
      </div>

      <div className="vuln-ladder" aria-live="polite">
        <div className="vuln-ladder-hdr">
          <span>Client (10.10.14.3)</span>
          <span>Server (10.10.10.5)</span>
        </div>
        {visible.map((f, i) => (
          <div key={i} className={`vuln-ladder-row ${f.dir} ${f.cls}`}>
            <span className="vuln-ladder-pill">
              {f.dir === 'right' ? `${f.msg} ──▶` : f.dir === 'left' ? `◀── ${f.msg}` : f.msg}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const NSE_PORTS = [
  {
    port: '21/tcp',
    service: 'vsftpd 3.0.3',
    defaultOut: 'ftp-anon: Anonymous FTP login allowed (FTP code 230)',
    vulnOut: 'Misconfiguration: anonymous login enabled (no remote RCE CVE).'
  },
  {
    port: '22/tcp',
    service: 'OpenSSH 8.2p1',
    defaultOut: 'ssh-hostkey: SHA256:xK9... (ECDSA), SHA256:mP2... (ED25519)',
    vulnOut: 'ssh2-enum-algos: AEAD ciphers enabled; no weak CBC.'
  },
  {
    port: '80/tcp',
    service: 'Apache 2.4.49',
    defaultOut: 'http-title: Corp Portal · http-robots.txt: /panel',
    vulnOut: 'VULNERABLE: CVE-2021-41773 Path Traversal in Apache 2.4.49!'
  },
  {
    port: '445/tcp',
    service: 'Samba 4.11',
    defaultOut: 'smb-security-mode: message_signing: disabled',
    vulnOut: 'smb-enum-shares: WorkShares readable without password.'
  }
];

export function NmapScriptsLab() {
  const [flags, setFlags] = useState({ sC: true, sV: true, vuln: false });
  const [selectedPort, setSelectedPort] = useState('21/tcp');

  const toggleFlag = (k) => setFlags((prev) => ({ ...prev, [k]: !prev[k] }));
  const cmd = `nmap ${flags.sC ? '-sC ' : ''}${flags.sV ? '-sV ' : ''}${flags.vuln ? '--script vuln ' : ''}10.10.14.22`;
  const active = NSE_PORTS.find((p) => p.port === selectedPort) || NSE_PORTS[0];

  return (
    <div className="vuln-dm" role="region" aria-label="Nmap NSE Host Port Matrix">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Nmap Host Port Matrix &amp; NSE</span>
        <div className="vuln-chips" style={{ marginBottom: 0 }}>
          {[
            ['sC', '-sC (Default)'],
            ['sV', '-sV (Versions)'],
            ['vuln', '--script vuln']
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`vuln-chip-btn ${flags[key] ? 'on' : ''}`}
              onClick={() => toggleFlag(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="vuln-term" style={{ marginBottom: '12px' }}>$ {cmd}</div>

      <div className="vuln-pipe" style={{ marginBottom: '12px' }}>
        {NSE_PORTS.map((p) => (
          <button
            key={p.port}
            type="button"
            className={`vuln-pipe-node ${selectedPort === p.port ? 'on' : ''}`}
            onClick={() => setSelectedPort(p.port)}
          >
            <span className="mono" style={{ fontSize: '12px' }}>{p.port}</span>
            <strong>{flags.sV ? p.service : 'open'}</strong>
          </button>
        ))}
      </div>

      <div className="vuln-term" aria-live="polite">
        <div>PORT: {active.port} {flags.sV ? `(${active.service})` : ''}</div>
        {flags.sC && <div className="y">|_ {active.defaultOut}</div>}
        {flags.vuln && <div className={active.vulnOut.includes('VULNERABLE') ? 'r' : 'g'}>|_ {active.vulnOut}</div>}
        {!flags.sC && !flags.vuln && <div className="vuln-t-dim">Toggle -sC or --script vuln above to inspect NSE output.</div>}
      </div>
    </div>
  );
}

export function FtpLab() {
  const [encrypted, setEncrypted] = useState(false);
  const [selectedFile, setSelectedFile] = useState('flag.txt');

  const files = {
    'backup.zip': 'RETR backup.zip → 4,096 bytes (PK\\x03\\x04 archive)',
    'notes.txt': 'RETR notes.txt → "TODO: disable anonymous ftp before prod"',
    'flag.txt': 'RETR flag.txt → "035db21c881520061c53e0536e44f815"'
  };

  return (
    <div className="vuln-dm" role="region" aria-label="FTP File Browser and Wiretap">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Remote FTP Folder &amp; Cleartext Sniffer</span>
        <div className="vuln-sw" role="group" aria-label="Protocol encryption">
          <button type="button" className={!encrypted ? 'on' : ''} onClick={() => setEncrypted(false)}>
            Plain FTP (port 21)
          </button>
          <button type="button" className={encrypted ? 'on' : ''} onClick={() => setEncrypted(true)}>
            SFTP over SSH (port 22)
          </button>
        </div>
      </div>

      <div className="vuln-two">
        <div className="vuln-win">
          <header>Remote /pub (logged in as anonymous)</header>
          <div className="vuln-win-body">
            {Object.keys(files).map((fn) => (
              <button
                key={fn}
                type="button"
                className={`vuln-btn ${selectedFile === fn ? 'vuln-btn-accent' : ''}`}
                onClick={() => setSelectedFile(fn)}
              >
                📄 {fn} (get)
              </button>
            ))}
          </div>
        </div>
        <div className="vuln-win">
          <header>Wireshark Packet Capture</header>
          <div className="vuln-term" style={{ borderRadius: 0, minHeight: '118px' }}>
            {encrypted ? (
              <span className="g">SSHv2 Encrypted Channel: 9f 4a c2 81 0e 7b ... (filename &amp; bytes hidden)</span>
            ) : (
              <span className="r">USER anonymous{'\n'}{files[selectedFile]}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SshLab() {
  const [mode, setMode] = useState('644');

  const scenarios = {
    pwd: {
      cmd: 'hydra -l root -P rockyou.txt ssh://10.10.10.5',
      out: '[22][ssh] login: root  password: summer2024  → brute-force succeeded.',
      ok: false
    },
    '644': {
      cmd: 'ssh -i id_rsa kavy@10.10.10.5',
      out: 'Permissions 0644 for "id_rsa" are too open.\nUNPROTECTED PRIVATE KEY FILE! Key ignored.',
      ok: true
    },
    '600': {
      cmd: 'chmod 600 id_rsa && ssh -i id_rsa kavy@10.10.10.5',
      out: 'Authenticated with publickey (ed25519). PasswordAuthentication=no.\nkavy@server:~$',
      ok: true
    }
  };
  const s = scenarios[mode];

  return (
    <div className="vuln-dm" role="region" aria-label="SSH Key Permissions and Auth Lab">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — SSH Authentication &amp; Key Permissions</span>
        <div className="vuln-sw" role="group" aria-label="SSH configuration">
          <button type="button" className={mode === 'pwd' ? 'on' : ''} onClick={() => setMode('pwd')}>Weak password</button>
          <button type="button" className={mode === '644' ? 'on' : ''} onClick={() => setMode('644')}>Key chmod 644</button>
          <button type="button" className={mode === '600' ? 'on' : ''} onClick={() => setMode('600')}>Key chmod 600</button>
        </div>
      </div>
      <div className="vuln-term" aria-live="polite">
        <div>$ {s.cmd}</div>
        <div className={s.ok ? 'g' : 'r'} style={{ marginTop: '6px' }}>{s.out}</div>
      </div>
    </div>
  );
}

export function TelnetLab() {
  const [typed, setTyped] = useState('root');
  const [useSsh, setUseSsh] = useState(false);

  const bytes = typed.split('').map((c) => `${c} (${c.charCodeAt(0).toString(16)})`).join('  ');

  return (
    <div className="vuln-dm" role="region" aria-label="Telnet Keystroke Sniffer">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — Live Keystroke Wiretap</span>
        <div className="vuln-sw" role="group" aria-label="Terminal protocol">
          <button type="button" className={!useSsh ? 'on' : ''} onClick={() => setUseSsh(false)}>Telnet (port 23)</button>
          <button type="button" className={useSsh ? 'on' : ''} onClick={() => setUseSsh(true)}>SSH (port 22)</button>
        </div>
      </div>

      <div className="vuln-row">
        <span className="mono" style={{ fontSize: '12.5px', color: 'var(--mu)' }}>Type input:</span>
        <input type="text" aria-label="Telnet keystroke input" value={typed} maxLength={24} onChange={(e) => setTyped(e.target.value)} />
      </div>

      <div className="vuln-term" aria-live="polite">
        <div className="vuln-t-dim">Wireshark TCP Stream:</div>
        {useSsh ? (
          <div className="g">Encrypted SSH payload: e4 9b 11 08 f2 3a 7c 90 ...</div>
        ) : (
          <div className="r">{bytes || '(type above to watch each keystroke cross the wire)'}</div>
        )}
      </div>
    </div>
  );
}

export function DnsLab() {
  const [restricted, setRestricted] = useState(false);
  const [qType, setQType] = useState('A');

  const records = {
    A: [{ name: 'corp.local.', type: 'A', val: '203.0.113.10' }],
    MX: [{ name: 'corp.local.', type: 'MX 10', val: 'mail.corp.local.' }],
    TXT: [{ name: 'corp.local.', type: 'TXT', val: '"v=spf1 include:_spf.corp.local ~all"' }],
    AXFR: restricted
      ? [{ name: 'ns1.corp.local', type: 'AXFR', val: 'Transfer failed (allow-transfer restricted)' }]
      : [
          { name: 'dev.corp.local.', type: 'A', val: '10.10.2.22' },
          { name: 'vpn.corp.local.', type: 'A', val: '10.10.2.50' },
          { name: 'admin.corp.local.', type: 'A', val: '10.10.2.99' }
        ]
  };

  return (
    <div className="vuln-dm" role="region" aria-label="DNS Hierarchy and Zone Table Lab">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — DNS Resolution Chain &amp; AXFR Zone Table</span>
        <div className="vuln-sw" role="group" aria-label="Zone transfer ACL">
          <button type="button" className={!restricted ? 'on' : ''} onClick={() => setRestricted(false)}>AXFR open (unsafe)</button>
          <button type="button" className={restricted ? 'on' : ''} onClick={() => setRestricted(true)}>AXFR restricted (safe)</button>
        </div>
      </div>

      <div className="vuln-pipe" style={{ marginBottom: '12px' }}>
        {['1. Client', '2. Recursive', '3. Root (.)', '4. Authoritative'].map((hop) => (
          <div key={hop} className="vuln-pipe-node on" style={{ cursor: 'default' }}>
            <strong style={{ fontSize: '12.5px' }}>{hop}</strong>
          </div>
        ))}
      </div>

      <div className="vuln-chips">
        {['A', 'MX', 'TXT', 'AXFR'].map((t) => (
          <button key={t} type="button" className={`vuln-chip-btn ${qType === t ? 'on' : ''}`} onClick={() => setQType(t)}>
            dig {t} corp.local
          </button>
        ))}
      </div>

      <div className="vuln-mx-wrap">
        <table className="vuln-mx" style={{ display: 'table', marginBottom: 0 }}>
          <thead>
            <tr><th>Host / Name</th><th>Type</th><th>Value</th></tr>
          </thead>
          <tbody>
            {records[qType].map((r, i) => (
              <tr key={i}>
                <td className="mono">{r.name}</td>
                <td className="mono">{r.type}</td>
                <td className={`mono ${qType === 'AXFR' ? (restricted ? 'vuln-mx-ok' : 'vuln-mx-bad') : ''}`}>{r.val}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProxychainsLab() {
  const [tunnelOn, setTunnelOn] = useState(false);

  return (
    <div className="vuln-dm" role="region" aria-label="Proxychains 3-Node Pivot Topology">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">Practical Lab — 3-Node Pivot Topology</span>
        <div className="vuln-sw" role="group" aria-label="SSH SOCKS tunnel state">
          <button type="button" className={!tunnelOn ? 'on' : ''} onClick={() => setTunnelOn(false)}>Direct scan (blocked)</button>
          <button type="button" className={tunnelOn ? 'on' : ''} onClick={() => setTunnelOn(true)}>ssh -D 1080 + proxychains</button>
        </div>
      </div>

      <div className="vuln-pipe" style={{ marginBottom: '12px' }}>
        <div className="vuln-pipe-node on">
          <span className="mono" style={{ fontSize: '12px' }}>Attacker</span>
          <strong>10.10.14.3</strong>
        </div>
        <div className={`vuln-pipe-node ${tunnelOn ? 'on' : ''}`}>
          <span className="mono" style={{ fontSize: '12px' }}>{tunnelOn ? 'SOCKS5 :1080' : 'Firewall'}</span>
          <strong>{tunnelOn ? 'DMZ 192.168.1.10' : 'Blocked'}</strong>
        </div>
        <div className={`vuln-pipe-node ${tunnelOn ? 'on' : ''}`}>
          <span className="mono" style={{ fontSize: '12px' }}>Internal LAN</span>
          <strong>10.0.2.15:445</strong>
        </div>
      </div>

      <div className="vuln-term" aria-live="polite">
        <div className={tunnelOn ? 'g' : 'r'}>
          {tunnelOn
            ? 'proxychains nmap -sT -Pn -p 445 10.0.2.15\n|S-chain|-<>-127.0.0.1:1080-<><>-10.0.2.15:445-<><>-OK\n445/tcp open  microsoft-ds'
            : 'nmap 10.0.2.15\nNote: Host seems down (no route from external interface).'}
        </div>
      </div>
    </div>
  );
}
