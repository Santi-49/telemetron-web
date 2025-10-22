import React, { useContext, memo } from "react";
import { ThemeContext } from "components/ThemeContext";
import PropTypes from "prop-types";
import "./LiveFeatures.css";

/**
 * A memoized component designed to display a feature box with a title and content.
 * It is theme-aware and can conditionally render its content, making it suitable for
 * displaying live data or other dynamic information that might not always be available.
 *
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.content - The main content to be displayed within the component.
 * @param {string} [props.title="Live Features"] - The title for the feature box.
 * @param {boolean} [props.renderContent=true] - A flag to determine if the content should be rendered. If false, a "No data available" message is shown.
 * @param {string} [props.fontSize="1rem"] - The CSS font-size for the component's title.
 * @returns {React.ReactElement} The LiveFeatures component.
 */
const LiveFeatures = memo(
  ({ content, title = "Live Features", renderContent = true, fontSize = "1rem" }) => {
    const { theme } = useContext(ThemeContext);

    return (
      <div className={`live-features-container ${theme}`}>
        <div className="live-features-header">
          <h3 style={{ fontSize }}>{title}</h3>
        </div>
        <div className="live-features-content">
          {renderContent ? (
            content
          ) : (
            <div className="no-data">No data available</div>
          )}
        </div>
      </div>
    );
  }
);

LiveFeatures.propTypes = {
  content: PropTypes.node,
  title: PropTypes.string,
  renderContent: PropTypes.bool,
};

export default LiveFeatures;
