import React, { useContext, useState } from "react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Form from "components/Form/Form.jsx";
import { login, identity } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import ReCAPTCHA from "react-google-recaptcha";
import { ThemeContext } from "components/ThemeContext";
import { useAuth } from "../../components/Auth/AuthContext";
import { useCookieConsent } from "../../components/CookieConsent/CookieConsent";
import { useLoading } from 'components/LoadingContext';

const siteKey = import.meta.env.VITE_SITE_KEY;

/**
 * The Login page component.
 * It handles user authentication, including form submission, API interaction,
 * and conditional reCAPTCHA verification. It also manages user session state,
 * theme changes upon successful login, and interacts with cookie consent
 * for security features.
 *
 * @param {object} props - The component props.
 * @param {(theme: string) => void} props.changeTheme - Function to change the application's theme.
 * @returns {React.ReactElement} The Login page component.
 */
export default function Login({ changeTheme }) {
  const { messages, setMessages, addMessage } = useContext(MessageContext);
  const recaptcha = useRef();
  const [captchaShow, setCaptchaShow] = useState(false);
  const navigate = useNavigate();
  const { theme, setTheme } = useContext(ThemeContext);
  const { isLoggedOut, setUser } = useAuth();
  const { start, stop } = useLoading();
  

  // Get cookie consent from context
  const { cookiesAccepted, toggleCookieConsent, getCookiePreferences } =
    useCookieConsent();

  // Check if functional cookies are accepted
  const [functionalCookiesAccepted, setFunctionalCookiesAccepted] = useState(
    () => {
      const prefs = getCookiePreferences();
      return prefs.functional === true;
    }
  );

  useEffect(() => {
    document.title = "Login";
    changeTheme("dark");

    // Only check identity if not explicitly logged out
    if (!isLoggedOut) {
      const checkIdentity = async () => {
        start();
        const id = await identity();
        stop();
        if (id) {
          changeTheme(id.theme);
          navigate("/");
        }
      };
      checkIdentity();
    }

    // Listen for cookie consent changes
    const handleCookieChange = (e) => {
      const prefs = getCookiePreferences();
      setFunctionalCookiesAccepted(prefs.functional === true);
    };

    window.addEventListener("cookieConsentChange", handleCookieChange);
    return () => {
      window.removeEventListener("cookieConsentChange", handleCookieChange);
    };
  }, []);

  const HandleLogin = async (event) => {
    event.preventDefault();

    if (event.target.username.value === "") {
      addMessage({ type: "danger", text: "Please enter your username" });
      return;
    }

    if (event.target.password.value === "") {
      addMessage({ type: "danger", text: "Please enter your password" });
      return;
    }

    let captchaValue = "";
    if (captchaShow) {
      if (functionalCookiesAccepted) {
        if (!recaptcha.current) {
          addMessage({
            type: "danger",
            text: "reCAPTCHA could not be loaded. Please try again or check your browser settings.",
          });
          return;
        }

        captchaValue = recaptcha.current.getValue();
        if (!captchaValue) {
          addMessage({ type: "danger", text: "Please complete the reCAPTCHA" });
          return;
        }
      } else {
        // User has declined functional cookies but reCAPTCHA is requested
        addMessage({
          type: "warning",
          text: "Security verification requires functional cookies. Please accept cookies to continue.",
        });
        toggleCookieConsent();
        return;
      }
    }

    const data = {
      recaptchaToken: captchaValue,
      username: event.target.username.value,
      password: event.target.password.value,
    };

    document.body.style.cursor = "wait";
    start(); // Start loading indicator
    const response = await login(data);
    document.body.style.cursor = "default";

    stop(); // Stop loading indicator

    if (response.status > 300) {
      // Check if backend requires recaptcha
      if (
        response.data &&
        response.data.showRecaptcha === true &&
        !captchaShow
      ) {
        setCaptchaShow(true);

        // Dispatch recaptchaNeeded event for CookieConsent component
        window.dispatchEvent(new CustomEvent("recaptchaNeeded"));

        if (!functionalCookiesAccepted) {
          addMessage({
            type: "warning",
            text: "For security verification, functional cookies are required. Please accept cookies to continue.",
          });
          toggleCookieConsent();
        } else {
          addMessage({
            type: "warning",
            text: "Please complete the reCAPTCHA verification.",
          });
        }
      } else if (response.status === 400) {
        addMessage({ type: "danger", text: "Invalid reCAPTCHA" });
      } else if (response.status === 401) {
        addMessage({ type: "danger", text: "Invalid username or password" });
        event.target.password.value = "";
      } else {
        addMessage({ type: "danger", text: "Login failed" });
      }
    } else {
      // Successful login
      const id = response.data.user;
      setCaptchaShow(false);

      addMessage({ type: "success", text: "Login successful" });
      changeTheme(id.theme);

      // Set the user in the auth context before navigating
      setUser(id);

      // Small delay to ensure state updates before navigation
      setTimeout(() => {
        navigate("/");
      }, 100);
    }

    if (recaptcha.current) {
      recaptcha.current.reset();
    }
  };

  // Render the reCAPTCHA separately instead of within the Form's children prop
  const renderRecaptcha = () => {
    if (captchaShow) {
      if (functionalCookiesAccepted) {
        return (
          <div className="recaptcha-container mt-4">
            <ReCAPTCHA ref={recaptcha} sitekey={siteKey} />
          </div>
        );
      } else {
        return (
          <div className="recaptcha-container mt-4">
            <div className="alert alert-warning">
              <strong>Cookie consent required:</strong> Security verification
              requires functional cookies.
            </div>
            <button
              className="btn btn-sm btn-outline-primary ml-2 center"
              onClick={toggleCookieConsent}
            >
              Update Cookie Settings
            </button>
          </div>
        );
      }
    }
    return null;
  };

  return (
    <>
    <button className="btn btn-primary mr-4" style={{ position: "absolute", top: "20px", right: "20px" }} onClick={() => navigate("/")}>
      Live Stream
    </button>
      <div id="left">
        <img src="ima/icon-light.png" alt="Login" />
      </div>

      <div className="center login-container">
        <div className="login-content">
          <Form
            title="Login"
            action={HandleLogin}
            actionName="Login"
            form={[
              {
                id: 1,
                label: "Username",
                type: "text",
                name: "username",
                placeholder: "Enter your username or email",
              },
              {
                id: 2,
                label: "Password",
                type: "password",
                name: "password",
                placeholder: "Enter your password",
              },
            ]}
          />
          {renderRecaptcha()}
        </div>

        <div className="login-footer">
          <p className="policy-links text-white">
            <a href="/privacy" className="text-white">
              Privacy Policy
            </a>{" "}
            |{" "}
            <a href="/cookie-policy" className="text-white">
              Cookie Policy
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
