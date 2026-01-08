# CS437 Assignment 1: SCADA Security Report (Task 2)

**Team Members:** [Member 1], [Member 2], [Member 3]
**Task:** Task 2 - Water Distribution Pump Station Control

---

## 1. Scenario Overview
Our system simulates a **Water Distribution Pump Station**. The interface allows operators to monitor Pump RPM, Line Pressure, and Power Consumption. Operators can perform actions like changing pump speed, switching between manual/automatic modes, and acknowledging fault alarms.

## 2. Identified & Implemented Vulnerabilities

### A. SQL Injection (SQLi)
*   **Vulnerability Type:** Error-based SQL injection via string concatenation.
*   **Location:** `/api/user/login` (Operator Login).
*   **Description:** The application takes the username directly from the input and concatenates it into the SQL query without sanitization.
*   **Exploitation:** An attacker can use the payload `admin' OR '1'='1` to bypass authentication.
*   **WAF Bypass:** A weak WAF was implemented using regex keyword filtering (SELECT, UNION, etc.). However, it can be bypassed using techniques like case sensitivity or comments (e.g., `UNI/**/ON SELECT`).

### B. Broken Authentication
*   **Vulnerability Type:** Lack of Rate Limiting and CAPTCHA.
*   **Location:** `/api/admin/login` (Admin Login).
*   **Description:** The admin portal allows unlimited login attempts, making it vulnerable to dictionary and brute-force attacks.
*   **Exploitation:** Using a tool like **Burp Suite Intruder**, we demonstrated that thousands of passwords can be tested in seconds without the server blocking the IP.

### C. XXE Injection (SVG Upload)
*   **Vulnerability Type:** XML External Entity (XXE) in SVG processing.
*   **Location:** `/api/upload` (Documents Tab).
*   **Description:** The server accepts SVG files (which are XML-based) and parses them using a vulnerable parser that resolves external entities.
*   **Exploitation:** We uploaded an SVG containing a SYSTEM entity pointing to a local file (e.g., `file:///C:/windows/win.ini`). The server parsed the entity and included the file content in the metadata description returned to the user.

### D. Classic XXE (Configuration)
*   **Location:** `/api/config` (Internal Pump Settings).
*   **Description:** Similar to the upload vulnerability, the configuration endpoint accepts raw XML to adjust pump parameters but fails to disable DTD processing.

---

## 3. Patching and Remediation

### A. SQL Injection Patch
*   **Method:** Switched from string concatenation to **Parameterized Queries (Prepared Statements)**.
*   **Effect:** The input is treated strictly as data, not executable code, neutralizing SQLi.

### B. Authentication Hardening
*   **Method:** Implemented `express-rate-limit`.
*   **Effect:** After 5 failed attempts, the IP is blocked for 15 minutes, effectively stopping brute-force attacks.

### C. Secure XML Processing
*   **Method:** Disallowed `DOCTYPE` and `ENTITY` declarations in the XML parser.
*   **Effect:** The server rejects any XML containing external entities, preventing XXE.

---

## 4. Monitoring System
We developed a monitoring dashboard that:
*   Intercepts all incoming HTTP requests.
*   Logs request time, method, URL, and payload.
*   **Classification:** Uses pattern matching to flag suspected attacks (e.g., if a payload contains `UNION` or `ENTITY`).
*   Displays these in a real-time table for administrators.

## 5. Database Population & Algorithm
*   **User Records:** 108 records.
*   **Log Records:** 50 records.
*   **Algorithm:** We used a Node.js script (`seed.js`) that randomly pairs 20 common first names with 20 last names and generates unique usernames like `patricia.garcia512`. Roles are assigned with weighted randomness (90% operator/viewer, 10% admin).

---

## 6. Testing & Demonstration (Tools Used)
*   **Burp Suite:** Used for SQLi bypass and Brute-force demonstration.
*   **Custom Python Scripts:** Used for automated XXE payload delivery.
*   **Postman:** Used for testing API endpoints during development.
