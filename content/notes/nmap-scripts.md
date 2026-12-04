---
title: "Nmap & Scripting Engine (NSE)"
symbol: "Nm"
category: "Network"
readTime: 2
tldr: "Nmap maps open ports and running daemons; NSE scripts automate vulnerability detection and service checks."
red: "Run targeted scripts (-sC, --script vuln) to discover exposed services, default accounts, and known CVEs."
blue: "Scan your own perimeter with Nmap, disable banner disclosure, and restrict scanning visibility with firewalls."
next: "ftp"
---

### What is Nmap?
Nmap (Network Mapper) is the foundational tool for network reconnaissance. It identifies live hosts, open ports, listening service daemons, and operating system fingerprints.

Beyond basic port scanning, Nmap includes the **Nmap Scripting Engine (NSE)**—a powerful Lua-based scripting framework that automates tasks ranging from advanced service enumeration to vulnerability exploitation.

### Essential scanning flags
In everyday penetration testing and lab practice, these flags form the core toolkit:

```bash
# Comprehensive service & OS scan with default scripts
nmap -sC -sV -oN scan_results.txt <target_ip>
```
- `-sS`: Stealth SYN scan. Sends SYN packets and tears down the connection upon receiving SYN-ACK without completing the full handshake.
- `-sV`: Version detection. Probes open ports to determine the exact software banner and version.
- `-sC`: Runs default NSE scripts (equivalent to `--script=default`).
- `-p-`: Scans all 65,535 ports instead of just the top 1,000 common ports.

### Leveraging the Nmap Scripting Engine (NSE)
NSE scripts are grouped into categories such as `auth`, `vuln`, `discovery`, and `safe`.

#### 1. Checking for anonymous FTP
```bash
nmap --script ftp-anon -p 21 <target_ip>
```
If anonymous access is permitted, Nmap logs in and lists the root directory.

#### 2. Scanning for known CVEs
```bash
nmap --script vuln -p 80,443 <target_ip>
```
Nmap tests open web ports against known vulnerability signatures and reports CVE identifiers.

### Key takeaways
- **Scan all ports**: Attackers and administrators often run sensitive services on non-standard ports (e.g. running SSH on port 2222 or HTTP on 8080).
- **Audit your own assets**: Use Nmap regularly to verify that unexpected ports are not inadvertently exposed to the internet.


### Useful NSE categories & scripts from my notes
From my port enumeration notes, combining `-sV` with targeted scripts saves huge amounts of time without noisy `--script vuln` floods:
- **HTTP**: `nmap -p 80,443 --script=http-enum,http-robots.txt,ssl-cert,ssl-enum-ciphers <target>`
- **SMB**: `nmap -p 445 --script=smb-enum-shares,smb-security-mode <target>`
- **SSH**: `nmap -p 22 --script=ssh-hostkey,ssh2-enum-algos <target>`
- **SNMP (UDP)**: `nmap -sU -p 161 -sV --script=snmp-brute <target>`
- **RDP / LDAP**: `nmap -sV -p 3389 --script=rdp-ntlm-info <target>` and `nmap -p 389 --script="ldap*" <target>`

### Practical workflow tip
Run a fast all-port TCP sweep first (`nmap -p- --min-rate 2000 <target>`), then run `-sC -sV` **only** on the discovered open ports so you get deep version & script output in seconds instead of waiting 20 minutes.
