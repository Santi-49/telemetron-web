import { useEffect } from "react";
import { Link } from "react-router-dom";

/**
 * A static page component that provides information about the Telemetron application.
 * It includes a description of the platform's features, its purpose, and links to the privacy and cookie policies.
 *
 * @returns {React.ReactElement} The About page component.
 */
export default function About() {
  useEffect(() => {
    document.title = "About";
  }, []);

  return (
    <>
      <header>
        <h1>About Telemetron</h1>
      </header>
      <section>
        <p>
          Telemetron is a comprehensive telemetry tracking and analysis platform
          built with React. This web application helps motorsport teams,
          cyclists, runners, and other sports enthusiasts analyze performance
          data in real-time and post-session.
        </p>
        <p>
          The platform offers advanced telemetry tracking capabilities across
          various sports and activities, including:
        </p>
        <ul>
          <li>
            <strong>Real-time Lap/Activity Tracking:</strong> Monitor live
            session data with automatic lap detection and timing for motorsport,
            or distance and pace for cycling and running
          </li>
          <li>
            <strong>Interactive Maps:</strong> Custom mapping with start/finish
            lines, sector points, and route markers for tracks, trails, and
            courses
          </li>
          <li>
            <strong>Performance Analysis:</strong> Detailed lap time
            comparisons, speed vs. distance plots, and sector analysis
          </li>
          <li>
            <strong>Session Replay:</strong> Review and analyze past sessions
            with comprehensive data visualization
          </li>
          <li>
            <strong>Multi-device Support:</strong> Track multiple
            participants/devices simultaneously and compare their performance
            across different sports
          </li>
          <li>
            <strong>Custom Route Creation:</strong> Upload GPX files to create
            detailed maps with checkpoints and sectors for any sport or activity
          </li>
          <li>
            <strong>Data Export:</strong> Download track data in GPX and JSON
            formats for external analysis
          </li>
        </ul>
        <p>
          Telemetron features a dynamic dashboard with draggable and
          customizable widgets including time plots, speed-distance charts,
          interactive maps, and detailed activity tables. The intuitive
          interface makes it easy to filter and compare specific laps or
          segments, analyze sector times, and identify areas for improvement.
        </p>
        <p>
          Whether you're optimizing lap times in motorsport, analyzing cycling
          performance on mountain trails, tracking running metrics, or comparing
          team performances, Telemetron provides the visualization tools and
          analytical capabilities needed to extract meaningful insights from
          complex telemetry data across a variety of sports and activities.
        </p>
      </section>

      <footer>
        <p>&copy; 2025 Santiago Romagosa</p>
        <p className="policy-links">
          <Link to="/privacy" className="text-color">
            Privacy Policy
          </Link>{" "}
          |{" "}
          <Link to="/cookie-policy" className="text-color">
            Cookie Policy
          </Link>
        </p>
        <p className="version">Telemetron Web v1.1</p>
      </footer>
    </>
  );
}
