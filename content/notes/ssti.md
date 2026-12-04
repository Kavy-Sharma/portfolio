---
title: "Server-Side Template Injection (SSTI)"
symbol: "St"
category: "Injection"
readTime: 3
tldr: "User input enters template syntax, and the server template engine evaluates it as code."
red: "Test plaintext and code contexts with template probes like ${7*7} or {{7*7}} to confirm execution and read engine data."
blue: "Keep templates fixed and pass user text strictly as data variables rather than concatenating input into template strings."
next: "command-injection"
---

### What is Server-Side Template Injection?
Server-Side Template Injection (SSTI) happens when user input is concatenated directly into a server-side template instead of being passed in as data. The template engine cannot separate user text from template syntax, so it evaluates expressions inside the input on the server.

### Plaintext context vs. HTML reflection
When an application simply prints `name=kavy` as `Hello kavy`, it reflects input as data with no code execution. During testing, the first check is whether input is only reflected or executed inside the template.

In a **plaintext context**, code looks like:
```text
render('Hello ' + username)
```
Sending a URL such as `?username=${7*7}` causes the template engine to evaluate `${7*7}` and return `Hello 49`. Seeing `49` confirms template injection.

### Code context
In a **code context**, user input is placed inside an existing template expression:
```text
greeting = getQueryParameter('greeting')
engine.render("Hello {{" + greeting + "}}", data)
```
Requesting `?greeting=data.username` lets an attacker break out of or reference objects inside the template expression. Different template engines use different syntax, so identifying the engine matters before crafting follow-up probes.

### Why it matters
Once template execution is confirmed, attackers look up the engine's objects and documentation to inspect configuration values, read sensitive application secrets, or reach remote code execution depending on what the template environment exposes.

### How to defend against it
1. **Never build templates from user strings**: Keep the template layout fixed and pass untrusted values strictly as data parameters to `render(template, data)`.
2. **Use logic-less or sandboxed templates where possible**: Restrict arbitrary code execution and sensitive object access inside template contexts.
3. **Validate and encode**: Treat user-controlled values as untrusted strings, not executable template expressions.
