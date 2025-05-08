import React from "react";
import { Link } from "react-router-dom";
import "./Buble_Element.css";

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
