import React, { useContext, memo } from "react";
import { ThemeContext } from "components/ThemeContext";
import PropTypes from "prop-types";
import "./LiveFeatures.css";

// Use memo to prevent unnecessary re-renders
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
