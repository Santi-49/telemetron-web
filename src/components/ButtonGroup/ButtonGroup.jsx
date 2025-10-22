import React from "react";

/**
 * @typedef {object} Button
 * @property {string} [label] - The text to display on the button.
 * @property {string} [className] - Additional CSS classes for the button.
 * @property {() => any} [onClick] - The function to call when the button is clicked. The return value is passed to `onButtonClick`.
 * @property {React.ReactElement} [component] - A custom React component to render instead of a standard button.
 */

/**
 * A component that renders a group of buttons.
 * It can render standard buttons from a configuration object or render custom components.
 *
 * @param {object} props - The component props.
 * @param {Button[]} props.buttons - An array of button configuration objects.
 * @param {(result: any) => void} [props.onButtonClick] - A callback function that is executed when any button is clicked, receiving the result from the button's `onClick` handler.
 * @param {string} [props.divClassName] - CSS classes for the container div.
 * @returns {React.ReactElement} The ButtonGroup component.
 */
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
