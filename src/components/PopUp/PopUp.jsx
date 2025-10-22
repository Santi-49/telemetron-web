import React, { useRef, useState, useEffect } from 'react';
import "./PopUp.css";
import ButtonGroup from '../ButtonGroup/ButtonGroup';

/**
 * A reusable modal popup component.
 * It can be triggered by a button or controlled programmatically via props.
 * The popup includes a title, content area, and a customizable button group for actions.
 *
 * @param {object} props - The component props.
 * @param {string} props.title - The title to display at the top of the popup.
 * @param {React.ReactNode} props.children - The content to be rendered inside the popup.
 * @param {Array<object>} props.submitButtons - An array of button configuration objects passed to the `ButtonGroup` component.
 * @param {() => void} [props.onClose] - An optional callback function that is called when the popup is closed.
 * @param {React.ReactElement} [props.openButton] - An optional button element that will trigger the popup to open when clicked.
 * @param {boolean} [props.open=false] - A boolean to control the popup's state programmatically.
 * @param {string} [props.width='auto'] - The CSS width of the popup box.
 * @param {string} [props.height='auto'] - The CSS height of the popup box.
 * @returns {React.ReactElement} The PopUp component.
 */
const PopUp = ({
  title,
  children,
  submitButtons,
  onClose,
  openButton,
  open = false,
  width = 'auto',
  height = 'auto',

}) => {
  const popupBoxStyle = {
    width: width,
    height: height,
  };
  const overlayRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (open) {
      handleOpen();
    }
    else {
      handleClose();
    }
  }, [open]);

  const handleClickOutside = event => {
    if (overlayRef.current && event.target === overlayRef.current) {
      handleClose();
    }
  };

  const handleOpen = () => {
    setShow(true);
    setTimeout(() => {
      setIsOpen(true);
    }, 1);
  };

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) {
      onClose();
    }
    setTimeout(() => {
      setShow(false);
    }, 300);
  };

  const handleSubmit = (value) => {
    if (value !== false) {
      handleClose();
    }
  };

  return (
    <>
      {(openButton) && React.cloneElement(openButton, { onClick: handleOpen })}
      {show && (
      <div className={`popup-overlay ${isOpen ? 'open' : 'close'}`} ref={overlayRef} onClick={handleClickOutside}>
        <div
          className={`popup-box ${isOpen ? 'open' : 'close'}`}
          style={popupBoxStyle}
        >
          <img className="close-button change-hover-color inv-color" onClick={handleClose} src="/ima/close.svg" alt="Close" />
          <h2 className="popup-title">{title}</h2>
          <div className="popup-content">{children}    
          <ButtonGroup divClassName="bottom-right" buttons={submitButtons} onButtonClick={handleSubmit}/>
          </div>
        </div>
      </div>
      )}
    </>
  );
};
export default PopUp;
