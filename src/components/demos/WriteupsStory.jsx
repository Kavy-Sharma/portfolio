import React, { useState } from 'react';
import { StorySection } from '../StoryLayout';

const MACHINES = [
  {
    key: 'meow',
    name: 'Meow',
    platform: 'HTB Starting Point',
    terminal: [
      '$ nmap -sV 10.129.x.x',
      '23/tcp open  telnet  Linux telnetd',
      '$ telnet 10.129.x.x',
      'Meow login: root',
      '# id  ->  uid=0(root)'
    ],
    lessonTitle: 'One lesson: close unauthenticated Telnet',
    lessonBody:
      'Telnet allowed root login with no password. Before looking for complex exploits, check what services are exposed and whether default or empty credentials work.'
  },
  {
    key: 'fawn',
    name: 'Fawn',
    platform: 'HTB Starting Point',
    terminal: [
      '$ nmap -sV -sC 10.129.x.x',
      '21/tcp open  ftp  vsftpd',
      '| ftp-anon: Anonymous FTP login allowed',
      'ftp> ls',
      'flag.txt'
    ],
    lessonTitle: 'One lesson: disable anonymous FTP',
    lessonBody:
      'Anonymous FTP exposed files directly without credentials. File-transfer services should require authentication and expose only intended directories.'
  },
  {
    key: 'dancing',
    name: 'Dancing',
    platform: 'HTB Starting Point',
    terminal: [
      '$ nmap -p 445 --script smb-enum-shares 10.129.x.x',
      '445/tcp open  microsoft-ds',
      '$ smbclient -N //10.129.x.x/WorkShares',
      'smb: \\> dir'
    ],
    lessonTitle: 'One lesson: lock down SMB shares',
    lessonBody:
      'An SMB share needed no password. Network shares should enforce least-privilege access rather than allowing unauthenticated guest browsing.'
  },
  {
    key: 'basic',
    name: 'Basic Pentesting',
    platform: 'TryHackMe',
    terminal: [
      '$ nmap -sV -sC 10.10.x.x',
      '# Enumerate web directories & WordPress users',
      '# Brute-force discovered account credentials',
      '$ ssh user@10.10.x.x  ->  foothold'
    ],
    lessonTitle: 'One lesson: enumeration narrows the path',
    lessonBody:
      'Combining directory discovery, WordPress user enumeration, and credential testing revealed access without guessing blindly.'
  },
  {
    key: 'rootme',
    name: 'RootMe',
    platform: 'TryHackMe',
    terminal: [
      '# Upload panel blocks .php, accepts alternate extension',
      '# Reverse shell foothold established',
      '$ find / -perm -4000 2>/dev/null',
      '# SUID binary abused  ->  uid=0(root)'
    ],
    lessonTitle: 'One lesson: validate uploads and audit SUID',
    lessonBody:
      'Extension-only upload filtering was bypassed for initial access, and an unnecessary SUID permission provided the path to root.'
  },
  {
    key: 'kenobi',
    name: 'Kenobi',
    platform: 'TryHackMe',
    terminal: [
      '# Enumerate SMB, ProFTPd commands & NFS shares',
      '$ mount -t nfs 10.10.x.x:/var /mnt/nfs',
      '# Copy SSH key via ProFTPd -> login over SSH',
      '# PATH hijacking on SUID binary  ->  root'
    ],
    lessonTitle: 'One lesson: chained exposures compound',
    lessonBody:
      'Vulnerable ProFTPd commands, exposed NFS shares, and PATH hijacking each looked small alone, but chaining them led to full root compromise.'
  }
];

export default function WriteupsStory() {
  const [selected, setSelected] = useState(0);
  const current = MACHINES[selected];

  return (
    <>
      <StorySection
        chapter="Enumerate first"
        num="Machine Write-ups · 6 boxes"
        className="story-intro"
      >
        <h1>Six machines, six lessons</h1>
        <p className="story-lede">
          Notes from Hack The Box Starting Point (Meow, Fawn, Dancing) and TryHackMe (Basic
          Pentesting, RootMe, Kenobi). Attacker view: enumerate first. Defender view: close what
          let me in.
        </p>

        <div className="story-stage">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            {MACHINES.map((machine, idx) => (
              <button
                key={machine.key}
                type="button"
                className="btn"
                style={{ padding: '7px 14px', fontSize: '13px' }}
                aria-pressed={idx === selected}
                onClick={() => setSelected(idx)}
              >
                {machine.name}
              </button>
            ))}
          </div>

          <div className="story-two" style={{ alignItems: 'start' }}>
            <div className="story-pre" aria-label={`${current.name} terminal story`}>
              <div style={{ fontWeight: 700, marginBottom: '8px', opacity: 0.85 }}>
                {current.name} · {current.platform}
              </div>
              {current.terminal.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>

            <div>
              <h3 style={{ marginTop: 0 }}>{current.lessonTitle}</h3>
              <p className="story-why">{current.lessonBody}</p>
            </div>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="HTB Starting Point" num="Chapter 1">
        <h2>Meow, Fawn, Dancing: open by default</h2>
        <p className="story-why">
          The first three boxes taught a clear defender rule: basic misconfigurations on common
          ports give away access before any exploit is needed.
        </p>

        <div className="story-three">
          <div className="card">
            <h3>Meow</h3>
            <p className="story-why">Telnet allowed root with no password.</p>
          </div>
          <div className="card">
            <h3>Fawn</h3>
            <p className="story-why">Anonymous FTP exposed files directly.</p>
          </div>
          <div className="card">
            <h3>Dancing</h3>
            <p className="story-why">An SMB share needed no password.</p>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="TryHackMe" num="Chapter 2">
        <h2>Basic Pentesting, RootMe, Kenobi</h2>
        <p className="story-why">
          Moving from single-service boxes to multi-step methodology: service discovery, web
          enumeration, foothold, and privilege escalation.
        </p>

        <div className="story-three">
          <div className="card">
            <h3>Basic Pentesting</h3>
            <p className="story-why">
              Brute-force enumeration and WordPress user discovery.
            </p>
          </div>
          <div className="card">
            <h3>RootMe</h3>
            <p className="story-why">
              File extension validation bypass and SUID exploitation.
            </p>
          </div>
          <div className="card">
            <h3>Kenobi</h3>
            <p className="story-why">
              Vulnerable ProFTPd commands, NFS share enumeration, and path hijacking.
            </p>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Takeaway" num="Chapter 3">
        <h2>Enumeration matters more than exploitation</h2>
        <div className="story-two">
          <div className="card">
            <span className="mono mu">ATTACKER VIEW</span>
            <p className="story-why" style={{ marginTop: '8px' }}>
              Enumerate ports, shares, web routes, and local permissions thoroughly before trying
              exploits.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">DEFENDER VIEW</span>
            <p className="story-why" style={{ marginTop: '8px' }}>
              Close what lets attackers in: disable legacy services, require auth on shares, and
              audit SUID and PATH permissions.
            </p>
          </div>
        </div>
      </StorySection>
    </>
  );
}
