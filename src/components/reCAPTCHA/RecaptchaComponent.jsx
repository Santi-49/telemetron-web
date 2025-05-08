import React, { useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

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
