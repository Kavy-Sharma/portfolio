---
title: "Broken Access Control"
symbol: "Ac"
category: "Access"
readTime: 3
tldr: "Users access data or admin actions they should not reach because authorization checks are missing or bypassable."
red: "Test direct admin URLs, tamper with role parameters, swap HTTP methods, or send X-Original-URL headers."
blue: "Enforce server-side role and ownership checks on every endpoint and HTTP method, denying by default."
next: "broken-authentication"
---

### What is Broken Access Control?
Access control restricts users so they can only view their own data and run actions permitted for their role. When a non-admin user can reach admin functionality or another user's records, access control is broken.

### Vertical privilege escalation & common flaws
Vertical privilege escalation happens when a lower-privileged user gains access to higher-privileged features, such as an admin panel:
1. **Direct URL access**: Sensitive paths like `/admin` are not linked in the UI, or are only disclosed in `robots.txt`, JavaScript files, or backup files—yet visiting the URL directly succeeds.
2. **Client-controlled role values (RBAC bypass)**: Applications sometimes check a value like `roleid=2` coming from a hidden form field, JSON body, cookie, or URL parameter. Modifying `roleid` to an admin role bypasses the check.
3. **Platform misconfiguration (`X-Original-URL` / `X-Rewrite-URL`)**: A front-end proxy or load balancer blocks `GET /admin`, while the backend trusts `GET /` combined with an `X-Original-URL: /admin` or `X-Rewrite-URL: /admin` header.
4. **Method-based bypass**: Access control is enforced on `POST /admin` or `GET /admin`, but `PUT` or `PATCH` slips through because authorization is tied to the HTTP method rather than the underlying action.

### Horizontal privilege escalation
When an application uses user-supplied IDs without checking ownership, one user can read or modify another user's records by swapping the identifier in the request.

### How to defend against it
1. **Enforce authorization server-side on every request**: Never rely on hiding UI buttons, client-side checks, or front-end proxy rules alone.
2. **Deny by default**: Verify both session identity and role/ownership on every endpoint and HTTP method.
3. **Do not trust client-supplied role fields or override headers**: Derive roles from the server session and strip or ignore untrusted URL-rewrite headers.
