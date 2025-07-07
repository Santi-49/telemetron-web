import React from "react";

export default function ButtonGroup({ buttons, onButtonClick, divClassName }) {
  return (
    <div className={divClassName}>
      {buttons.map((button, index) =>
        button.component ? (
          <React.Fragment key={index}>{button.component}</React.Fragment>
        ) : (
          <button
            key={index}
            className={`ms-2 ${button.className}`}
            onClick={() => {
              let result = null;
              if (button.onClick) {
                result = button.onClick();
              }
              if (onButtonClick) {
                onButtonClick(result);
              }
            }}
          >
            {button.label}
          </button>
        )
      )}
    </div>
  );
}
