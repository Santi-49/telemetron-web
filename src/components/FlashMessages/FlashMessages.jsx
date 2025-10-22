import { useContext } from "react";
import { MessageContext } from "./MessageContext";
import "./FlashMessages.css";

/**
 * A component that displays flash messages to the user.
 * Messages are retrieved from the `MessageContext` and rendered as dismissible alerts.
 * The component handles the display and removal of these messages.
 *
 * @returns {React.ReactElement} The FlashMessages component, which renders a list of alerts.
 */
export default function FlashMessages() {
  const { messages, removeMessage, fadingMessages } =
    useContext(MessageContext);

  return (
    <div className="flash-messages">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`alert alert-${
            msg.type
          } flash-alert alert-dismissible fade show ${
            fadingMessages.has(msg.id) ? "fade-out" : ""
          }`}
          role="alert"
        >
          {msg.text}
          <button
            type="button"
            className="btn-close"
            onClick={() => removeMessage(msg.id)}
          ></button>
        </div>
      ))}
    </div>
  );
}
