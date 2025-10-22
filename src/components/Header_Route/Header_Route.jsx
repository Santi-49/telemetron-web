import { Link } from "react-router-dom";
import React from "react";
import "./Header_Route.css";
import ButtonGroup from "../ButtonGroup/ButtonGroup";

/**
 * A header component that displays a breadcrumb-style navigation path and an optional group of buttons.
 *
 * @param {object} props - The component props.
 * @param {string[]} props.path - An array of strings representing the names of the pages in the breadcrumb trail.
 * @param {string[]} props.dest - An array of strings representing the destination routes for each part of the breadcrumb trail. The order should correspond to the `path` array.
 * @param {object[]} [props.buttons] - An optional array of button configuration objects to be rendered on the right side of the header, passed to the `ButtonGroup` component.
 * @param {boolean} [props.fixed=false] - If true, the header will have a fixed position at the top of the page.
 * @returns {React.ReactElement} The Header_Route component.
 */
export default function Header_Route({
  path,
  dest,
  buttons,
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
