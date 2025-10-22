import React from "react";
import { Link } from "react-router-dom";
import "./styles/Policy.css";

/**
 * A static page component that displays the application's privacy policy.
 * It outlines the types of data collected, how it's used, user rights under GDPR,
 * and other legal information.
 *
 * @returns {React.ReactElement} The Privacy page component.
 */
export default function Privacy() {
  // Current date will be used to show when the policy was last updated
  const lastUpdated = "May 8, 2025";

  return (
    <div className="policy-container">
      <div className="policy-header">
        <Link to="/" className="home-button">
          <i className="fas fa-home"></i> Home
        </Link>
        <h1>Privacy Policy</h1>
        <div className="last-updated">Last Updated: {lastUpdated}</div>
      </div>

      <section>
        <h2>1. Introduction</h2>
        <p>
          Welcome to <strong>[YOUR_COMPANY_NAME]</strong>'s Privacy Policy. This
          document explains how we collect, use, and protect your personal data
          in accordance with the General Data Protection Regulation (GDPR) and
          other applicable privacy laws.
        </p>
        <p>
          <em>
            <strong className="placeholder-note">
              [REPLACE WITH YOUR COMPANY NAME AND BRIEF DESCRIPTION OF YOUR
              SERVICE]
            </strong>
          </em>
        </p>
      </section>

      <section>
        <h2>2. Data Controller Information</h2>
        <p>The data controller for your personal information is:</p>
        <div className="contact-info">
          <p>
            <strong>Company Name:</strong>{" "}
            <span className="placeholder-note">[YOUR_COMPANY_NAME]</span>
          </p>
          <p>
            <strong>Registration Number:</strong>{" "}
            <span className="placeholder-note">[YOUR_REGISTRATION_NUMBER]</span>
          </p>
          <p>
            <strong>Registered Address:</strong>{" "}
            <span className="placeholder-note">[YOUR_COMPANY_ADDRESS]</span>
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <span className="placeholder-note">[CONTACT_EMAIL]</span>
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            <span className="placeholder-note">[CONTACT_PHONE]</span>
          </p>
        </div>
      </section>

      <section>
        <h2>3. Data Protection Officer</h2>
        <p>
          <span className="placeholder-note">
            [INCLUDE IF YOU HAVE A DATA PROTECTION OFFICER - OTHERWISE STATE
            THAT YOU DO NOT HAVE ONE AND PROVIDE ALTERNATIVE CONTACT DETAILS FOR
            PRIVACY INQUIRIES]
          </span>
        </p>
      </section>

      <section>
        <h2>4. Personal Data We Collect</h2>
        <p>We collect and process the following personal data:</p>
        <ul>
          <li>
            <strong>Account Information:</strong> Username and password (hashed)
          </li>
          <li>
            <strong>Contact Information:</strong> Email address (when provided,
            used only for contact purposes, not marketing)
          </li>
          <li>
            <strong>Technical Data:</strong> IP addresses for security and login
            monitoring purposes
          </li>
        </ul>
        <p>
          <strong>Note:</strong> We do not collect any special categories of
          personal data.
        </p>
      </section>

      <section>
        <h2>5. How We Use Your Data</h2>
        <table className="data-usage-table">
          <thead>
            <tr>
              <th>Purpose</th>
              <th>Data Types</th>
              <th>Legal Basis</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Account creation and authentication</td>
              <td>Username, password (hashed)</td>
              <td>Contractual necessity</td>
            </tr>
            <tr>
              <td>Security monitoring and fraud prevention</td>
              <td>IP address, login attempts</td>
              <td>Legitimate interest</td>
            </tr>
            <tr>
              <td>Communication about your account</td>
              <td>Email address</td>
              <td>Contractual necessity</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>6. Data Retention</h2>
        <p>
          We retain your personal data for as long as your account remains
          active. Once you delete your account, your personal data will be
          removed from our systems.
        </p>
        <p>
          For security and audit purposes, certain log data including IP
          addresses and timestamps may be retained for a period of{" "}
          <span className="placeholder-note">
            [SPECIFY RETENTION PERIOD FOR LOGS, E.G., 90 DAYS]
          </span>{" "}
          after which they are automatically deleted.
        </p>
      </section>

      <section>
        <h2>7. Your Data Protection Rights</h2>
        <p>Under the GDPR, you have the following rights:</p>
        <ul>
          <li>
            <strong>Right to Access:</strong> You can request a copy of the
            personal data we hold about you.
          </li>
          <li>
            <strong>Right to Rectification:</strong> You can ask us to correct
            inaccurate or incomplete data.
          </li>
          <li>
            <strong>Right to Erasure:</strong> You can ask us to delete your
            personal data in certain circumstances.
          </li>
          <li>
            <strong>Right to Restrict Processing:</strong> You can ask us to
            limit how we use your data in certain circumstances.
          </li>
          <li>
            <strong>Right to Data Portability:</strong> You can ask us to
            transfer your data to another organization in a machine-readable
            format.
          </li>
          <li>
            <strong>Right to Object:</strong> You can object to our processing
            of your data in certain circumstances.
          </li>
        </ul>
        <p>
          To exercise any of these rights, please contact us using the details
          provided in the "Data Controller Information" section.
        </p>
      </section>

      <section>
        <h2>8. Third-Party Data Recipients</h2>
        <p>We may share your personal data with the following third parties:</p>
        <ul>
          <li>
            <strong>Google reCAPTCHA:</strong> For security verification
            purposes. Google's Privacy Policy can be found at{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://policies.google.com/privacy
            </a>
          </li>
          <li>
            <span className="placeholder-note">
              [LIST ANY OTHER THIRD PARTIES WITH WHOM YOU SHARE DATA, E.G.,
              HOSTING PROVIDERS, ANALYTICS SERVICES, ETC.]
            </span>
          </li>
        </ul>
      </section>

      <section>
        <h2>9. International Data Transfers</h2>
        <p>
          <span className="placeholder-note">
            [EXPLAIN IF YOU TRANSFER DATA OUTSIDE THE EU/EEA, AND IF SO, WHAT
            SAFEGUARDS ARE IN PLACE - E.G., STANDARD CONTRACTUAL CLAUSES,
            ADEQUACY DECISIONS, ETC.]
          </span>
        </p>
        <p>
          When using Google reCAPTCHA, your data may be transferred to Google
          servers located outside the EU/EEA. These transfers are protected by
          Standard Contractual Clauses approved by the European Commission.
        </p>
      </section>

      <section>
        <h2>10. Data Security</h2>
        <p>
          We implement appropriate technical and organizational measures to
          protect your personal data, including:
        </p>
        <ul>
          <li>Password hashing using modern cryptographic algorithms</li>
          <li>Secure HTTPS connections for all data transmissions</li>
          <li>Regular security audits and updates</li>
          <li>Access controls and authentication procedures</li>
        </ul>
      </section>

      <section>
        <h2>11. Automated Decision Making</h2>
        <p>
          We do not make any automated decisions, including profiling, that
          significantly affect you.
        </p>
      </section>

      <section>
        <h2>12. Cookie Usage</h2>
        <p>
          For detailed information about how we use cookies and similar
          technologies, please see our{" "}
          <a href="/cookie-policy">Cookie Policy</a>.
        </p>
      </section>

      <section>
        <h2>13. Changes to This Privacy Policy</h2>
        <p>
          We may update this policy from time to time. The latest version will
          always be available on our website, and significant changes will be
          communicated to you through the application or via email.
        </p>
      </section>

      <section>
        <h2>14. How to Complain</h2>
        <p>
          If you have concerns about how we handle your personal data, please
          contact us first. If you remain unsatisfied, you have the right to
          lodge a complaint with your local data protection authority.
        </p>
        <p>
          <span className="placeholder-note">
            [INCLUDE CONTACT DETAILS FOR RELEVANT DATA PROTECTION AUTHORITIES IN
            YOUR PRIMARY OPERATING REGIONS]
          </span>
        </p>
      </section>

      <div className="policy-footer">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="placeholder-note">[YOUR_COMPANY_NAME]</span>. All
          rights reserved.
        </p>
        <div className="footer-links">
          <Link to="/">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
