import React from "react";
import { Link } from "react-router-dom";
import "./Buble_Element.css";

/**
 * A reusable "bubble" component that acts as a clickable link with a title, text, and an icon.
 *
 * @param {object} props - The component props.
 * @param {string} props.title - The title to be displayed in the bubble.
 * @param {string} props.text - The descriptive text to be displayed below the title.
 * @param {string} props.ima_src - The source URL for the icon image.
 * @param {string} props.route - The destination route for the link.
 * @param {() => void} [props.onClick] - An optional click handler function to be executed on click.
 * @returns {React.ReactElement} The Buble_Element component.
 */
export default function Buble_Element({ title, text, ima_src, route, onClick }) {
  function handleClick() {
    if (onClick) {
      onClick();
    }
  }
  
  return (
    <>
      <Link to={route} className="buble-element" onClick={handleClick}>
        <h2>
          <img className="medium-icon inv-color" src={ima_src} alt="" />
          {title}
        </h2>
        <p>{text}</p>
      </Link>
    </>
  );
}
