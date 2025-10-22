import React, { useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

/**
 * A component that wraps the `react-google-recaptcha` library to provide
 * a simple way to integrate Google's reCAPTCHA for user verification.
 *
 * @param {object} props - The component props.
 * @param {(token: string|null) => void} props.onRecaptchaChange - A callback function that is executed when the reCAPTCHA state changes. It receives the verification token on success or `null` on expiration.
 * @returns {React.ReactElement} The RecaptchaComponent.
 */
const RecaptchaComponent = ({ onRecaptchaChange }) => {
  const recaptchaRef = useRef();

  const handleRecaptchaChange = (value) => {
    // This function will be called when the reCAPTCHA token is generated
    // You can send this token to the backend for verification
    onRecaptchaChange(value);
  };

  return (
    <div className="recaptcha-container">
      <ReCAPTCHA
        sitekey="6LdH8A8rAAAAAHylWUvYED_tjQcecb07I4zuGabd"
        onChange={handleRecaptchaChange}
        ref={recaptchaRef} // Optionally use a ref if needed
        size="normal" // You can change this to 'invisible' if using invisible reCAPTCHA
      />
    </div>
  );
};

export default RecaptchaComponent;
