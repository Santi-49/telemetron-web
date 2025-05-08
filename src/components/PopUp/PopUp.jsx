import React, { useRef, useState, useEffect } from 'react';
import "./PopUp.css";
import ButtonGroup from '../ButtonGroup/ButtonGroup';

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
