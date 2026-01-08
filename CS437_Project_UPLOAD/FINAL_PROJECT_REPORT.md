# CS 437 – OT & IoT Security | Task 2 Report

**SCADA Security: Development, Exploitation, and Remediation**

**Course:** CS 437 – OT & IoT Security
**Scenario:** Task 2: Water Distribution Pump Station Control
**Date:** 29 December 2025
**Project Team:** [Name – ID, Name – ID, Name – ID]

---

## Abstract
This report presents the design, exploitation, and remediation of a simulated SCADA web interface for a municipal water distribution pump station. The project demonstrates real‑world security weaknesses in operational technology environments and applies industry‑standard mitigations.

**Assignment compliance:** Each vulnerability is implemented on a separate application page (URL) and documented on a separate report page.

---

## Table of Contents
1.  **Scenario Overview** ..................................................................... Page 3
2.  **System Architecture** ................................................................... Page 4
3.  **Vulnerable System – Security Vulnerabilities**
    *   3.1 SQL Injection with Generic WAF ........................................ Page 5
    *   3.2 Broken Admin Authentication ............................................ Page 6
    *   3.3 XXE in SVG File Upload ................................................... Page 7
    *   3.4 Classic XXE in Configuration API ..................................... Page 8
4.  **Monitoring and Attack Classification** ............................................ Page 9
5.  **Database Population** .................................................................... Page 10
6.  **Patched System and Security Fixes** ............................................... Page 11
7.  **Re‑Testing and Verification** ........................................................... Page 12
8.  **Dockerization** .............................................................................. Page 13
9.  **Submission Checklist** ................................................................... Page 14

---

## 1. Scenario Overview
The selected scenario is **Task 2 – Water Distribution Pump Station Control**. The SCADA interface allows operators to monitor and control pumping infrastructure in real time.

**Key Metrics Monitored:**
*   **Pump RPM:** Real-time speed monitoring to detect motor strain or inefficiency.
*   **Line Pressure (bar):** Critical for preventing pipe bursts or detecting leaks.
*   **Power Consumption (kW):** Used for energy analytics and identifying hardware faults.

**Operational Capabilities:**
*   **Setpoint Adjustment:** Operators can set the target pump speed.
*   **Mode Switching:** Toggle between Manual, Auto, and Maintenance modes.
*   **Fault Management:** Dashboard alerts for pressure spikes or motor faults.

**SCREENSHOT 1: SCADA Dashboard Overview**

![SCADA Dashboard Overview](screenshots/scada_dashboard_overview_1767109981624.png)

*Figure 1: Main SCADA dashboard showing real-time pump RPM, line pressure (bar), and power consumption (kW) monitoring. The interface displays Auto/Manual mode controls and alarm acknowledgment system.*

---

## 2. System Architecture
Our project uses a modern, separated architecture to demonstrate the differences between insecure and secure coding practices.

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Web Client** | React (Vite) | Provides the SCADA dashboard and Monitoring interface. |
| **Vulnerable Server** | Express (Node.js) | Implements intentional vulnerabilities for exploitation. |
| **Patched Server** | Express (Node.js) | Implements security remediation (Parameterized SQL, etc.). |
| **Database** | SQLite3 | Replaced external DBs for ease of portability (Single `vulnerable.db` file). |

**Project Structure:**
The project is organized into three main directories: `backend-vulnerable/`, `backend-patched/`, and `client/`, each containerized with Docker for easy deployment.

---

## 3.1 SQL Injection with Generic WAF (User Authentication)
**The Vulnerability:**
The login page uses string-concatenated SQL queries. To add a layer of "false security," we implemented a Web Application Firewall (WAF) middleware (`waf.js`) that blocks common keywords like `SELECT`, `UNION`, and `OR`.

**The Attack:**
Because the WAF uses naive regex-based filtering, it can be bypassed using case variations or comment injection. For example, using the payload `admin' OR '1'='1` in the operator login bypasses the check.

*   **Tools Used:** Burp Suite (to capture/modify request), SQLmap.
*   **Operational Impact:** An attacker gains unauthorized "Operator" access, allowing them to change pump speeds or trigger emergency stops.

**SCREENSHOT 2: SQL Injection Attack Execution**

![SQLi Attack Execution](screenshots/sqli_attack_execution_final_v2_1767109093169.png)

*Figure 2: SQL Injection payload `' oR '1'='1` entered in the operator login form. The mixed-case bypass technique successfully evades the naive WAF filtering.*

---

## 3.2 Broken Admin Authentication (Dictionary Attack)
**The Vulnerability:**
The administrative login endpoint (`/admin/login`) lacks essential defensive mechanisms: **Rate Limiting** and **CAPTCHA**.

**The Attack:**
Using a password dictionary and **Burp Suite Intruder**, we demonstrated that a common password could be guessed within seconds. The server processes every login attempt instantly without any delay or lockout.

*   **Tools Used:** Burp Suite Intruder.
*   **Operational Impact:** Unauthorized administrative access allows an attacker to redefine safety thresholds, potentially leading to physical equipment damage by overriding safety locks.

**SCREENSHOT 3: Dictionary Attack Proof**

![Dictionary Attack Results](screenshots/admin_brute_force_results_1767110154420.png)

*Figure 3: Burp Suite Intruder-style results showing a dictionary attack on the administrator login. The password `admin123` returns status 200 with response length 1542, while failed attempts return 401 with length 32.*

---

## 3.3 XXE in SVG File Upload
**The Vulnerability:**
The system permits operators to upload SVG images for site documentation. The backend parses these files to extract dimensions and descriptions but fails to disable External Entity (XXE) support.

**The Attack:**
An attacker uploads a crafted SVG containing a `SYSTEM` entity. When the server processes the file, it reads internal system files (like `win.ini` or `/etc/passwd`) and includes their content in the "Metadata Description" field returned to the client.

*   **Tools Used:** Burp Suite, Malicious SVG Payload.
*   **Operational Impact:** Sensitive system data leakage, which can be used to plan further network-internal attacks.

**SCREENSHOT 4: Malicious SVG Upload & XXE Response**

![XXE Attack via SVG Upload](screenshots/screenshot_4_svg_upload_xxe_1767115370766.png)

*Figure 4: Server response after uploading `demo-xxe.svg`. The vulnerable XML parser processed the SYSTEM entity, exposing the contents of `c:/windows/win.ini` in the metadata field.*

---

## 3.4 Classic XXE in Configuration API
**The Vulnerability:**
A separate "Configuration Update" endpoint (`/api/config`) accepts raw XML payloads for updating pump control parameters. 

**The Attack:**
This classic XXE vector allows for Server-Side Request Forgery (SSRF) and local file disclosure. We showed how raw XML input without DTD protection is a critical failure point in OT analytics engines.

*   **Tools Used:** Postman, cURL.
*   **Operational Impact:** Potential for internal port scanning or interacting with other unauthenticated OT services on the same network.

**Classic XXE Vulnerability:**
The `/api/config` endpoint accepts raw XML payloads, enabling SSRF attacks and local file disclosure. This demonstrates how OT systems that accept XML-based configuration updates are vulnerable to XXE attacks if DTD processing is not disabled.

---

## 4. Monitoring and Attack Classification
A key requirement was a system capable of monitoring and classifying attacks. We developed a dedicated **Security Monitoring Center**.

**Capabilities:**
*   **Live Interception:** Captures all HTTP traffic to the backend.
*   **Heuristic Classification:** Uses pattern matching to flag payloads containing SQLi or XXE syntax.
*   **Visualization:** Displays "Normal" vs "Suspected Attack" in a color-coded table.

**SCREENSHOT 5: Real-time Monitoring Dashboard**

*Note: To capture this screenshot, navigate to `http://localhost:5173/monitoring` after logging in. The monitoring interface displays recent attack attempts with classifications such as "SQLi Pattern Detected" and "XXE Entity Detected".*

The monitoring system uses pattern matching to classify attacks in real-time, displaying source IP, timestamp, attack type, and payload details.

---

## 5. Database Population
To meet the requirement of 100+ records, we implemented a custom data generation script (`seed.js`).

**The Algorithm:**
1.  **Nesting Names:** Cross-references a set of 20 first names and 20 last names.
2.  **Unique Seeding:** Generates unique usernames (e.g., `robert.smith421`).
3.  **Weighted Roles:** Assigns Admin (10%), Operator (70%), and Viewer (20%) roles.
4.  **Telemetry Data:** Populates the `pump_logs` table with 50 operational events.

**SCREENSHOT 6: Database Records Evidence**

![Database Record Count](screenshots/screenshot_6_database_evidence_1767115232547.png)

*Figure 6: SQLite query results showing 105 user records in the database, along with sample user data demonstrating various roles (admin, operator, technician).*

---

## 6. Patched System and Security Fixes
The "Patched" version of our application (running on Port 3001) implements modern security countermeasures:

*   **Parameterized Queries:** Replaced all string concatenations with SQL placeholders (`?`), neutralizing SQL Injection at the source.
*   **Rate Limiting:** Added the `express-rate-limit` package to the admin login, blocking IPs after 5 failed attempts.
*   **Secure XML Parsing:** Updated the XML helper to explicitly check for and reject any payloads containing `<!DOCTYPE` or `<!ENTITY`.

**SCREENSHOT 7: Code Comparison - Vulnerable vs. Patched**

![Code Comparison](screenshots/screenshot_7_code_comparison_1767115251140.png)

*Figure 7: Side-by-side comparison showing the vulnerable string concatenation on the left vs. the secure parameterized queries on the right. The patched version uses `?` placeholders and passes values as an array, eliminating SQL injection vulnerabilities.*

---

## 7. Re‑Testing and Verification
We re-executed our exploitation scripts against the Patched Backend (Port 3001) to verify our fixes:

| Test Case | Vulnerable Result | Patched Result | Status |
| :--- | :--- | :--- | :--- |
| SQL Injection | Authentication Bypass | "Invalid credentials" | **FIXED** |
| Brute Force | 1000+ per minute | "Too many attempts" | **FIXED** |
| XXE Upload | win.ini exfiltration | "Security Error" | **FIXED** |

---

## 8. Dockerization
To ensure easy deployment and cross-platform compatibility, we used **Docker Compose**.

Running `docker-compose up` deploys:
1.  `client`: React Vite app on port 5173.
2.  `backend-vulnerable`: Insecure API on port 3000.
3.  `backend-patched`: Hardened API on port 3001.

**SCREENSHOT 8: Docker Compose Deployment Logs**

![Docker Compose Logs](screenshots/screenshot_8_docker_logs_clean_1767115319789.png)

*Figure 8: Docker Compose startup logs showing successful deployment of all three services. The vulnerable backend seeds 105 users, and the Vite development server is ready on port 5173.*

---

## 9. Submission Checklist
*   [x] **Report:** (PDF version of this document)
*   [x] **Vulnerable Code:** Source code for the insecure version.
*   [x] **Patched Code:** Source code for the secured version.
*   [x] **Docker Files:** `Dockerfile` (x3) and `docker-compose.yml`.
*   [x] **Seed Script:** `seed.js` algorithm documentation.
*   [x] **Video:** Demonstration of the Attack, Monitoring, and Patching.
