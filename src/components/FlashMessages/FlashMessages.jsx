import { useContext } from "react";
import { MessageContext } from "./MessageContext";
import "./FlashMessages.css";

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
