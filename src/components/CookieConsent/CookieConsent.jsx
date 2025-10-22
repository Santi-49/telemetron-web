import React, { useState, useEffect, createContext, useContext } from "react";
import "./CookieConsent.css";
import ButtonGroup from "../ButtonGroup/ButtonGroup";
import { MessageContext } from "../FlashMessages/MessageContext.jsx";

/**
 * @typedef {object} CookiePreferences
 * @property {boolean} necessary - Always true.
 * @property {boolean} functional - For enhanced functionality like reCAPTCHA.
 * @property {boolean} analytics - For analytics purposes.
 * @property {boolean} marketing - For marketing and advertising.
 */

/**
 * @typedef {object} CookieConsentContextType
 * @property {boolean} cookiesAccepted - Whether the user has accepted any non-essential cookies.
 * @property {() => void} toggleCookieConsent - Function to manually show/hide the consent banner.
 * @property {() => CookiePreferences} getCookiePreferences - Function to retrieve the user's saved cookie preferences.
 */

/**
 * React context for managing and sharing cookie consent state.
 * @type {React.Context<CookieConsentContextType>}
 */
export const CookieConsentContext = createContext({
  cookiesAccepted: false,
  toggleCookieConsent: () => {},
  getCookiePreferences: () => ({}),
});

/**
 * Provider component that manages the state for cookie consent.
 * It displays a banner if consent has not been given and makes consent data
 * available to its children via the `CookieConsentContext`.
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be wrapped by the provider.
 * @returns {React.ReactElement} The CookieConsentProvider component.
 */
export const CookieConsentProvider = ({ children }) => {
  const [showBanner, setShowBanner] = useState(() => {
    return localStorage.getItem("cookies_accept") === null;
  });

  const [cookiesAccepted, setCookiesAccepted] = useState(() => {
    const consent = localStorage.getItem("cookies_accept");
    return consent === "true";
  });

  // Track if reCAPTCHA is needed (should make functional cookies required)
  const [recaptchaNeeded, setRecaptchaNeeded] = useState(false);

  // Function to get saved cookie preferences
  const getCookiePreferences = () => {
    try {
      const savedPrefs = localStorage.getItem("cookie_preferences");
      return savedPrefs
        ? JSON.parse(savedPrefs)
        : {
            necessary: true,
            functional: false,
            analytics: false,
            marketing: false,
          };
    } catch (e) {
      console.error("Error parsing cookie preferences:", e);
      return {
        necessary: true,
        functional: false,
        analytics: false,
        marketing: false,
      };
    }
  };

  // Listen for reCAPTCHA needed event
  useEffect(() => {
    const handleRecaptchaNeeded = () => {
      setRecaptchaNeeded(true);

      // If reCAPTCHA is needed and functional cookies aren't accepted, show the banner
      const prefs = getCookiePreferences();
      if (!prefs.functional) {
        setShowBanner(true);
      }
    };

    window.addEventListener("recaptchaNeeded", handleRecaptchaNeeded);
    return () => {
      window.removeEventListener("recaptchaNeeded", handleRecaptchaNeeded);
    };
  }, []);

  // Function to toggle cookie banner visibility
  const toggleCookieConsent = () => {
    setShowBanner((prev) => !prev);
  };

  // Cookie decision handler that will be passed to CookieConsent component
  const handleCookieDecision = (accepted, preferences) => {
    setCookiesAccepted(accepted);

    // Create a custom event to notify components that might need to know about cookie changes
    window.dispatchEvent(
      new CustomEvent("cookieConsentChange", {
        detail: { accepted, preferences },
      })
    );
  };

  return (
    <CookieConsentContext.Provider
      value={{
        cookiesAccepted,
        toggleCookieConsent,
        getCookiePreferences,
      }}
    >
      {children}
      {showBanner && (
        <CookieConsentBanner
          onCookieDecision={(accepted, prefs) => {
            handleCookieDecision(accepted, prefs);
            setShowBanner(false);
          }}
          requiredForFunctionality={recaptchaNeeded}
        />
      )}
    </CookieConsentContext.Provider>
  );
};

/**
 * Custom hook to access the cookie consent context.
 * @returns {CookieConsentContextType} The cookie consent context value.
 */
export const useCookieConsent = () => useContext(CookieConsentContext);

/**
 * A banner component for gathering user cookie consent.
 * It provides options to accept all, reject all, or customize cookie preferences.
 * It also handles cases where certain cookies are required for functionality (e.g., reCAPTCHA).
 *
 * @param {object} props - The component props.
 * @param {(accepted: boolean, prefs: CookiePreferences) => void} props.onCookieDecision - Callback executed when the user makes a choice.
 * @param {boolean} [props.requiredForFunctionality=false] - Flag indicating if functional cookies are required for a feature on the page.
 * @returns {React.ReactElement} The CookieConsentBanner component.
 */
const CookieConsentBanner = ({
  onCookieDecision,
  requiredForFunctionality = false,
}) => {
  const { addMessage } = useContext(MessageContext);
  const [showDetails, setShowDetails] = useState(false);
  const [cookiePreferences, setCookiePreferences] = useState({
    necessary: true, // Always required and can't be disabled
    functional: requiredForFunctionality, // For enhanced functionality like reCAPTCHA
    analytics: false, // For analytics
    marketing: false, // For marketing purposes
  });

  // Update functional cookies state when requiredForFunctionality changes
  useEffect(() => {
    if (requiredForFunctionality) {
      setCookiePreferences((prev) => ({
        ...prev,
        functional: true,
      }));
    }
  }, [requiredForFunctionality]);

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };

    setCookiePreferences(allAccepted);
    localStorage.setItem("cookies_accept", "true");
    localStorage.setItem("cookie_preferences", JSON.stringify(allAccepted));

    if (onCookieDecision) {
      onCookieDecision(true, allAccepted);
    }

    addMessage?.({
      type: "success",
      text: "Cookie preferences saved successfully.",
    });
  };

  const handleRejectAll = () => {
    const onlyNecessary = {
      necessary: true,
      functional: requiredForFunctionality, // Keep functional cookies if they're required
      analytics: false,
      marketing: false,
    };

    setCookiePreferences(onlyNecessary);

    // If functional cookies are required but rejected, treat it as a partial acceptance
    const accepted = requiredForFunctionality || false;
    localStorage.setItem("cookies_accept", accepted.toString());
    localStorage.setItem("cookie_preferences", JSON.stringify(onlyNecessary));

    if (onCookieDecision) {
      onCookieDecision(accepted, onlyNecessary);
    }

    if (requiredForFunctionality) {
      addMessage?.({
        type: "info",
        text: "You've chosen to use only essential cookies and required functional cookies.",
      });
    } else {
      addMessage?.({
        type: "info",
        text: "You've chosen to use only essential cookies.",
      });
    }
  };

  const handleSavePreferences = () => {
    // Ensure functional cookies are enabled if required
    const updatedPreferences = {
      ...cookiePreferences,
      functional: requiredForFunctionality
        ? true
        : cookiePreferences.functional,
    };

    const accepted =
      updatedPreferences.functional ||
      updatedPreferences.analytics ||
      updatedPreferences.marketing;

    localStorage.setItem("cookies_accept", accepted.toString());
    localStorage.setItem(
      "cookie_preferences",
      JSON.stringify(updatedPreferences)
    );

    if (onCookieDecision) {
      onCookieDecision(accepted, updatedPreferences);
    }

    addMessage?.({
      type: "success",
      text: "Cookie preferences saved successfully.",
    });
  };

  const toggleDetails = () => {
    setShowDetails(!showDetails);
  };

  const handleCheckboxChange = (cookieType) => {
    // If this is a functional cookie and it's required, don't allow toggling
    if (cookieType === "functional" && requiredForFunctionality) {
      return;
    }

    setCookiePreferences((prev) => ({
      ...prev,
      [cookieType]: !prev[cookieType],
    }));
  };

  return (
    <div className="cookie-consent-wrapper">
      <div className="cookie-consent-container">
        <div className="cookie-consent-content">
          <h3>This website uses cookies</h3>

          <p>
            We use cookies to enhance your browsing experience and provide
            website functionality.
            {requiredForFunctionality && (
              <strong>
                {" "}
                Security features like reCAPTCHA require functional cookies to
                work properly.
              </strong>
            )}
          </p>

          {showDetails ? (
            <div className="cookie-preferences">
              <div className="cookie-option">
                <label className="cookie-label">
                  <input
                    type="checkbox"
                    checked={cookiePreferences.necessary}
                    disabled={true}
                  />
                  <span>Essential Cookies</span>
                </label>
                <p className="cookie-description">
                  Necessary for the website to function properly. Cannot be
                  disabled.
                </p>
              </div>

              <div className="cookie-option">
                <label className="cookie-label">
                  <input
                    type="checkbox"
                    checked={cookiePreferences.functional}
                    onChange={() => handleCheckboxChange("functional")}
                    disabled={requiredForFunctionality}
                  />
                  <span>
                    Functional Cookies{" "}
                    {requiredForFunctionality && "(Required for Security)"}
                  </span>
                </label>
                <p className="cookie-description">
                  {requiredForFunctionality
                    ? "Required for security features like reCAPTCHA to protect against unauthorized access."
                    : "Enables enhanced functionality and personalization, including security features like reCAPTCHA."}
                </p>
              </div>

              <div className="cookie-option">
                <label className="cookie-label">
                  <input
                    type="checkbox"
                    checked={cookiePreferences.analytics}
                    onChange={() => handleCheckboxChange("analytics")}
                  />
                  <span>Analytics Cookies</span>
                </label>
                <p className="cookie-description">
                  Help us understand how visitors interact with our website.
                </p>
              </div>

              <div className="cookie-option">
                <label className="cookie-label">
                  <input
                    type="checkbox"
                    checked={cookiePreferences.marketing}
                    onChange={() => handleCheckboxChange("marketing")}
                  />
                  <span>Marketing Cookies</span>
                </label>
                <p className="cookie-description">
                  Used to deliver more relevant advertising based on your
                  interests.
                </p>
              </div>
            </div>
          ) : null}

          <div className="cookie-consent-actions">
            {!showDetails ? (
              <>
                <button
                  className="cookie-button-secondary"
                  onClick={toggleDetails}
                >
                  Customize
                </button>
                <button
                  className="cookie-button-secondary"
                  onClick={handleRejectAll}
                >
                  {requiredForFunctionality
                    ? "Reject Non-Essential"
                    : "Reject All"}
                </button>
                <button
                  className="cookie-button-primary"
                  onClick={handleAcceptAll}
                >
                  Accept All
                </button>
              </>
            ) : (
              <>
                <button
                  className="cookie-button-secondary"
                  onClick={() => setShowDetails(false)}
                >
                  Back
                </button>
                <button
                  className="cookie-button-primary"
                  onClick={handleSavePreferences}
                >
                  Save Preferences
                </button>
              </>
            )}
          </div>

          <div className="cookie-consent-footer">
            <p>
              For more information, please see our{" "}
              <a href="/privacy">Privacy Policy</a> and{" "}
              <a href="/cookie-policy">Cookie Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * A wrapper component for the `CookieConsentBanner`.
 * This is maintained for backward compatibility.
 *
 * @param {object} props - The component props.
 * @param {(accepted: boolean, prefs: CookiePreferences) => void} props.onCookieDecision - Callback executed when the user makes a choice.
 * @param {boolean} [props.requiredForFunctionality=false] - Flag indicating if functional cookies are required for a feature on the page.
 * @returns {React.ReactElement} The CookieConsentBanner component.
 */
const CookieConsent = ({
  onCookieDecision,
  requiredForFunctionality = false,
}) => {
  return (
    <CookieConsentBanner
      onCookieDecision={onCookieDecision}
      requiredForFunctionality={requiredForFunctionality}
    />
  );
};

export default CookieConsent;
