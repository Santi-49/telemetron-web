import React from "react";
import { Link } from "react-router-dom";
import "./styles/Policy.css";

/**
 * A static page component that displays the application's cookie policy.
 * It details the types of cookies used, their purpose, and how users can manage their preferences.
 *
 * @returns {React.ReactElement} The CookiePolicy page component.
 */
export default function CookiePolicy() {
  // Current date will be used to show when the policy was last updated
  const lastUpdated = "May 8, 2025";

  return (
    <div className="policy-container">
      <div className="policy-header">
        <Link to="/" className="home-button">
          <i className="fas fa-home"></i> Home
        </Link>
        <h1>Cookie Policy</h1>
        <div className="last-updated">Last Updated: {lastUpdated}</div>
      </div>

      <section>
        <h2>1. Introduction</h2>
        <p>
          This Cookie Policy explains how{" "}
          <strong className="placeholder-note">[YOUR_COMPANY_NAME]</strong> uses
          cookies and similar technologies to recognize you when you visit our
          application. It explains what these technologies are, why we use them,
          and your rights to control our use of them.
        </p>
      </section>

      <section>
        <h2>2. What Are Cookies?</h2>
        <p>
          Cookies are small data files that are placed on your computer or
          mobile device when you visit a website. Cookies are widely used by
          online service providers to facilitate and help to make the
          interaction between users and websites, mobile apps, and online
          platforms faster and easier, as well as to provide reporting
          information.
        </p>
        <p>
          Cookies set by the website owner (in this case,{" "}
          <span className="placeholder-note">[YOUR_COMPANY_NAME]</span>) are
          called "first-party cookies". Cookies set by parties other than the
          website owner are called "third-party cookies". Third-party cookies
          enable third-party features or functionality to be provided on or
          through the website or service you are using. The third parties that
          set these cookies can recognize your device both when it visits our
          application and when it visits certain other websites or services.
        </p>
      </section>

      <section>
        <h2>3. Why Do We Use Cookies?</h2>
        <p>
          We use first-party and third-party cookies for several reasons. Some
          cookies are required for technical reasons essential for our
          application to operate, and we refer to these as "essential" or
          "strictly necessary" cookies. Other cookies enable us to track and
          target the interests of our users to enhance the experience on our
          application. Third parties may also serve cookies through our
          application for security and fraud prevention purposes.
        </p>
      </section>

      <section>
        <h2>4. Types of Cookies We Use</h2>
        <p>
          The specific types of first- and third-party cookies served through
          our application and the purposes they perform are described below:
        </p>

        <h3>4.1 Essential Cookies</h3>
        <p>
          These cookies are strictly necessary to provide you with services
          available through our application. These include authentication
          cookies which allow you to access secure areas of our application.
        </p>
        <table className="cookie-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Provider</th>
              <th>Purpose</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>session_id</td>
              <td>First-party</td>
              <td>Authentication and session management</td>
              <td>Session</td>
            </tr>
            <tr>
              <td>csrf_token</td>
              <td>First-party</td>
              <td>Security - prevents Cross-Site Request Forgery attacks</td>
              <td>Session</td>
            </tr>
            <tr>
              <td className="placeholder-note">
                [ADD ANY OTHER ESSENTIAL COOKIES YOUR APPLICATION USES]
              </td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <h3>4.2 Functional Cookies</h3>
        <p>
          These cookies allow us to provide enhanced functionality and
          personalization. They may be set by us or by third-party providers
          whose services we have added to our application.
        </p>
        <table className="cookie-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Provider</th>
              <th>Purpose</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>cookies_accept</td>
              <td>First-party</td>
              <td>Remembers your cookie preferences</td>
              <td>1 year</td>
            </tr>
            <tr>
              <td>cookie_preferences</td>
              <td>First-party</td>
              <td>
                Stores your detailed cookie preferences (functional, analytics,
                marketing)
              </td>
              <td>1 year</td>
            </tr>
          </tbody>
        </table>

        <h3>4.3 Security & Anti-Fraud Cookies (Third-party)</h3>
        <p>
          These cookies are used for security verification and to prevent fraud
          through services like Google reCAPTCHA.
        </p>
        <table className="cookie-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Provider</th>
              <th>Purpose</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>_GRECAPTCHA</td>
              <td>Google (third-party)</td>
              <td>
                Used to provide risk analysis and distinguish between humans and
                bots
              </td>
              <td>6 months</td>
            </tr>
            <tr>
              <td>rc::a</td>
              <td>Google (third-party)</td>
              <td>Used to distinguish between humans and bots</td>
              <td>Persistent</td>
            </tr>
            <tr>
              <td>rc::c</td>
              <td>Google (third-party)</td>
              <td>Used to distinguish between humans and bots</td>
              <td>Session</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>5. Google reCAPTCHA</h2>
        <p>
          We use Google reCAPTCHA to protect our application from spam and
          abuse. When you interact with the reCAPTCHA feature, Google collects
          hardware and software information, such as device and application
          data, to provide, maintain, and improve the reCAPTCHA service. This
          information is used for security purposes and is not used by Google
          for personalized advertising.
        </p>
        <p>
          For more information about Google reCAPTCHA and Google's privacy
          policy, please visit:{" "}
          <a
            href="https://www.google.com/recaptcha/about/"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.google.com/recaptcha/about/
          </a>{" "}
          and{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://policies.google.com/privacy
          </a>
        </p>
      </section>

      <section>
        <h2>6. How Can You Control Cookies?</h2>
        <p>
          You have the right to decide whether to accept or reject cookies. You
          can exercise your cookie rights by setting your preferences in the
          Cookie Consent Banner that appears when you first visit our
          application.
        </p>
        <p>
          You can also change your cookie preferences at any time by clicking on
          the "Cookie Preferences" link in the footer of our application.
        </p>
        <p>
          <strong>Browser Controls:</strong> You can also set or amend your web
          browser controls to accept or refuse cookies. If you choose to reject
          cookies, you may still use our application though your access to some
          functionality and areas may be restricted. As the means by which you
          can refuse cookies through your web browser controls vary from browser
          to browser, you should visit your browser's help menu for more
          information.
        </p>
      </section>

      <section>
        <h2>7. Changes to This Cookie Policy</h2>
        <p>
          We may update this Cookie Policy from time to time. When we do, we
          will revise the updated date at the top of this page. If we make
          material changes to this Cookie Policy, we will notify you either
          through a notice on our application or by other means, such as email.
        </p>
      </section>

      <section>
        <h2>8. Contact Us</h2>
        <p>
          If you have any questions about our use of cookies, please contact us
          at:
        </p>
        <div className="contact-info">
          <p>
            <strong>Email:</strong>{" "}
            <span className="placeholder-note">[YOUR_CONTACT_EMAIL]</span>
          </p>
          <p>
            <strong>Postal Address:</strong>{" "}
            <span className="placeholder-note">[YOUR_POSTAL_ADDRESS]</span>
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            <span className="placeholder-note">[YOUR_PHONE_NUMBER]</span>
          </p>
        </div>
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
