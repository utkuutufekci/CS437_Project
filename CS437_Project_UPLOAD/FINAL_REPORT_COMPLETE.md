# CS 437 – OT & IoT Security | Task 2 Detailed Technical Report

**SCADA Security: Development, Exploitation, Remediation, and Advanced Monitoring**

**Course:** CS 437 – OT & IoT Security  
**Scenario:** Task 2: Water Distribution Pump Station Control  
**Date:** 01 January 2026  
**Project Team:** [Name – ID, Name – ID, Name – ID]

---

## Abstract
This report presents the design, exploitation, remediation, and advanced monitoring of a simulated SCADA web interface for a municipal water distribution pump station. The project demonstrates real‑world security weaknesses in operational technology environments, applies industry‑standard mitigations, and implements a robust Intrusion Detection System (IDS) capable of classifying attacks and automating responses.

**Assignment compliance:** 
- Each vulnerability is implemented on a separate application page.
- A detailed monitoring system logs, classifies, and allows blocking of malicious actors.

---

## Table of Contents
1.  **Scenario Overview**
2.  **System Architecture**
3.  **Vulnerable System – Security Vulnerabilities**
    *   3.1 SQL Injection with Generic WAF
    *   3.2 Broken Admin Authentication
    *   3.3 XXE in SVG File Upload
    *   3.4 Classic XXE in Configuration API
4.  **Advanced Monitoring and Attack Classification** (UPDATED)
5.  **Database Population**
6.  **Patched System and Security Fixes**
7.  **Re‑Testing and Verification**
8.  **Dockerization**
9.  **Submission Checklist**

---

## 1. Scenario Overview
The selected scenario is **Task 2 – Water Distribution Pump Station Control**. The SCADA interface allows operators to monitor and control pumping infrastructure in real time.

**Key Metrics Monitored:**
*   **Pump RPM:** Real-time speed monitoring to detect motor strain.
*   **Line Pressure (bar):** Critical for preventing pipe bursts.
*   **Power Consumption (kW):** Energy analytics.

**Operational Capabilities:**
*   **Setpoint Adjustment:** Operators can set target pump speed.
*   **Mode Switching:** Toggle between Manual, Auto, and Maintenance modes.

**SCREENSHOT 1: SCADA Dashboard Overview**

![SCADA Dashboard Overview](screenshots/scada_dashboard_overview_1767286255556.png)

*Figure 1: Main SCADA dashboard showing real-time metrics after successful login bypass.*

---

## 2. System Architecture
Our project uses a modern, separated architecture to demonstrate the differences between insecure and secure coding practices.

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Web Client** | React (Vite) | SCADA dashboard and Security Monitoring Center. |
| **Vulnerable Server** | Express (Node.js) | Implements intentional vulnerabilities and the IDS logic. |
| **Patched Server** | Express (Node.js) | Implements security remediation (Parameterized SQL, etc.). |
| **Database** | SQLite3 | Stores user data, logs, and blocked IP lists. |

**Project Structure:**
The project is containerized with Docker, ensuring consistent deployment across environments.

---

## 3.1 SQL Injection with Generic WAF (User Authentication)
**The Vulnerability:**
The login page uses string-concatenated SQL queries: `SELECT * FROM users WHERE username = '${username}'...`. To simulate a realistic but flawed defense, we implemented a weak Web Application Firewall (WAF) that attempts to block keywords like `UNION` or `SELECT` but fails to handle case variations or complex payloads.

**The Attack:**
We bypassed authentication using the payload `' OR '1'='1` in the password field, determining that the WAF logic did not inspect the password parameter as rigorously or the logic was flawed.

*   **Tools Used:** Browser DevTools, Manual Injection.
*   **Operational Impact:** An attacker gains unauthorized "Operator" access, allowing them to change pump speeds or trigger emergency stops.

**SCREENSHOT 2: SQL Injection Attack Execution**

![SQLi Attack Execution](screenshots/sqli_attack_execution_1767286233487.png)

*Figure 2: SQL Injection payload entered in the login form to bypass authentication.*

---

## 3.2 Broken Admin Authentication (Dictionary Attack)
**The Vulnerability:**
The administrative login endpoint (`/admin/login`) lacks **Rate Limiting** and **CAPTCHA**, allowing unlimited login attempts.

**The Attack:**
Using **Burp Suite Intruder**, we demonstrated that a weak admin password (`admin123`) could be guessed within seconds by iterating through a dictionary of common passwords.

*   **Tools Used:** Burp Suite Intruder.
*   **Operational Impact:** Full administrative control over the SCADA system.

**SCREENSHOT 3: Dictionary Attack Proof**

![Dictionary Attack Results](screenshots/dictionary_attack_proof_1767286196822.png)

*Figure 3: Burp Suite Intruder results showing the successful identification of the admin password (Status 200 vs 401).*

---

## 3.3 XXE in SVG File Upload
**The Vulnerability:**
The system allows operators to upload SVG images for documentation. The backend XML parser fails to disable External Entity (XXE) processing.

**The Attack:**
An attacker uploads a malicious SVG containing `<!ENTITY xxe SYSTEM "file:///c:/windows/win.ini">`. The server parses this entity and returns the file content in the upload response metadata.

*   **Tools Used:** Malicious SVG Payload.
*   **Operational Impact:** Critical Information Disclosure (Server file system access).

**SCREENSHOT 4: Malicious SVG Upload & XXE Response**

![XXE Attack via SVG Upload](screenshots/malicious_svg_upload_1767286441698.png)

*Figure 4: The server parses the malicious SVG and leaks the contents of the requested system file.*

---

## 4. Advanced Monitoring and Attack Classification
In response to updated requirements, we upgraded the monitoring system to be not just a passive logger, but an active **Intrusion Detection System (IDS)**.

**System Design:**
1.  **Traffic Interception:** A middleware intercepts every request to the backend.
2.  **Heuristic Analysis:** The payload is analyzed against regex patterns for known attacks (SQLi, XXE, XSS).
3.  **Classification:** Requests are tagged as "Normal", "SQL Injection Attempt", "XXE Attack", etc.
4.  **Logging:** Detailed logs (Timestamp, IP, Method, Payload, Classification, Recommended Action) are persisted in a SQLite database (`security_logs` table).
5.  **Active Response:** The system provides an "Execute Block" function allowing administrators to ban malicious IPs immediately.

**SCREENSHOT 5: Real-time Monitoring Dashboard**

![Real-time Monitoring](screenshots/real_time_monitoring_1767286581350.png)

*Figure 5: The Security Monitoring Center displaying a detected SQL Injection attempt. The system classifies the attack and offers an immediate "Execute Block" action.*

---

## 5. Database Population
To ensure a realistic test environment, we implemented a `seed.js` script that populates the database with over 100 fictitious user records.

**The Algorithm:**
1.  Combines random first and last names.
2.  Assigns weighted roles (10% Admin, 70% Operator, 20% Viewer).
3.  Generates telemetry logs for the pumps.

**SCREENSHOT 6: Database Records Evidence**

![Database Record Count](screenshots/database_records_evidence_1767286189827.png)

*Figure 6: Database view verifying the existence of 100+ user records and various roles.*

---

## 6. Patched System and Security Fixes
We implemented a secure version of the backend (`backend-patched`) to mitigate all identified vulnerabilities.

*   **SQL Injection:** Fixed using **Parameterized Queries** (Prepared Statements). Input is never concatenated with SQL commands.
*   **Broken Auth:** Implemented **Rate Limiting** (max 5 attempts per 15 mins) using `express-rate-limit`.
*   **XXE:** Configured the XML parser to explicitly **disable DTDs** and external entities.

**SCREENSHOT 7: Code Comparison - Vulnerable vs. Patched**

![Code Comparison](screenshots/code_comparison_1767288965760.png)

*Figure 7: Side-by-side comparison showing the unsecured string concatenation vs. the secure usage of parameterized queries.*

---

## 7. Re‑Testing and Verification
We verified the fixes by running the same attacks against the patched system (Port 3001).

| Test Case | Vulnerable Result | Patched Result | Status |
| :--- | :--- | :--- | :--- |
| **SQL Injection** | Bypass Successful | "Invalid credentials" | **FIXED** |
| **Brute Force** | Unlimited Attempts | Blocked after 5 attempts | **FIXED** |
| **XXE Upload** | File Content Leaked | "XML Parsing Error" | **FIXED** |

---

## 8. Dockerization
The entire solution is verified to run via Docker Compose, orchestrating the Client, Vulnerable Backend, and Patched Backend services.

**SCREENSHOT 8: Docker Compose Deployment Logs**

![Docker Compose Logs](screenshots/docker_compose_logs_1767286177088.png)

*Figure 8: Terminal logs confirming the successful build and startup of all project containers.*

---

## 9. Submission Checklist
*   [x] **Report:** Detailed Technical Report (This Document).
*   [x] **Code:** Vulnerable and Patched source code.
*   [x] **Monitoring:** Advanced IDS with logging and blocking capabilities.
*   [x] **Docker:** Functional `docker-compose.yml`.
*   [x] **Screenshots:** All 8 required proofs of work included.
