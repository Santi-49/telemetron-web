import { Link } from "react-router-dom";
import React from "react";
import "./Header_Route.css";
import ButtonGroup from "../ButtonGroup/ButtonGroup";

export default function Header_Route({
  path,
  dest,
  buttonName,
  buttons,
  OnClick,
  fixed = false,
}) {
  return (
    <header className={fixed ? "fixed-header" : undefined}>
      {path.map((item, index) => (
        <React.Fragment key={index}>
          <Link to={dest[index]}>
            <div
              key={index}
              className={index < path.length - 1 ? "buble wrap" : "wrap"}
            >
              <h5>{item}</h5>
            </div>
          </Link>
          {index < path.length - 1 && <h4 id="slash">/</h4>}
        </React.Fragment>
      ))}
      {buttons && <ButtonGroup buttons={buttons} divClassName={"right"} />}
    </header>
  );
}
