# Water Station Security Demo Guide

## 1. SQL Injection (SQLi)
**Target**: User Login (/user/login) (Operator Tab)
**Goal**: Bypass authentication without a password.

**Attack Payload**:
- Username: `admin' OR '1'='1`
- Password: `anything`

**Expected Result**:
- Vulnerable Mode: Logs you in as the first user (often admin) or simply bypasses check.
- Patched Mode: "Invalid credentials" (Blocked by parameterized query).

## 2. Broken Authentication (Brute Force)
**Target**: Admin Login (/admin/login) (Administrator Tab)
**Goal**: Brute force the admin password.

**Attack**:
- Using a script (like Burp Suite or Python), send 100 requests.
- **Vulnerable Mode**: All requests processed immediately.
- **Patched Mode**: After 5 attempts, you get "Too many login attempts".

## 3. XXE Injection (SVG Upload)
**Target**: Document Upload (/upload)
**Goal**: Read local server files.

**Attack**:
1. Go to "DOCUMENTS" page.
2. Select `demo-xxe.svg` (in the project root).
3. Click Upload.

**Expected Result**:
- Vulnerable Mode: The "Extracted Description" box will show the contents of `c:/windows/win.ini`.
- Patched Mode: Security Error or Sanitized output.

## System Monitoring
Check the **MONITORING** tab to see your attacks being logged in real-time!
