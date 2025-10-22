import React, { createContext, useState, useRef, useEffect } from "react";

/**
 * @typedef {object} Message
 * @property {number} id - A unique identifier for the message.
 * @property {'success' | 'info' | 'warning' | 'danger'} type - The type of the message, which determines its appearance.
 * @property {string} text - The content of the message.
 */

/**
 * @typedef {object} MessageContextType
 * @property {Message[]} messages - The array of currently active messages.
 * @property {(message: Omit<Message, 'id'>) => void} addMessage - Function to add a new message.
 * @property {(id: number) => void} removeMessage - Function to remove a message by its ID.
 * @property {Set<number>} fadingMessages - A set of message IDs that are currently in the process of fading out.
 */

/**
 * React context for managing flash messages.
 * @type {React.Context<MessageContextType>}
 */
const MessageContext = createContext();

/**
 * Provides the message state and functions to the application.
 * It handles adding, automatically removing, and manually removing flash messages with fade-out animations.
 *
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be wrapped by the provider.
 * @returns {React.ReactElement} The MessageProvider component.
 */
const MessageProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [fadingMessages, setFadingMessages] = useState(new Set()); // Use Set for efficient add/delete
  const activeTimers = useRef({}); // Ref to store active timer IDs

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      Object.values(activeTimers.current).forEach(
        ({ fadeTimer, removeTimer }) => {
          clearTimeout(fadeTimer);
          clearTimeout(removeTimer);
        }
      );
    };
  }, []);

  const addMessage = (message) => {
    const id = Date.now() + Math.random(); // More unique ID
    const newMessage = { ...message, id };
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    // Set timers for fade-out and removal
    const fadeTimer = setTimeout(() => {
      setFadingMessages((prev) => new Set(prev).add(id));
    }, 4100); // Start fade slightly earlier (5000ms total - 400ms transition - 500ms buffer?)

    const removeTimer = setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setFadingMessages((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      delete activeTimers.current[id]; // Clean up timer ref for this message
    }, 4500); // Remove after 4.5s (giving 400ms for fade/collapse)

    // Store timer IDs
    activeTimers.current[id] = { fadeTimer, removeTimer };
  };

  const removeMessage = (id) => {
    // Clear existing timers for this message
    if (activeTimers.current[id]) {
      clearTimeout(activeTimers.current[id].fadeTimer);
      clearTimeout(activeTimers.current[id].removeTimer);
      // No need to delete from activeTimers here, the new timer will handle it
    }

    // Trigger fade-out immediately
    setFadingMessages((prev) => new Set(prev).add(id));

    // Set timeout to remove the message after fade-out animation
    const removeTimer = setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setFadingMessages((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      delete activeTimers.current[id]; // Clean up timer ref
    }, 400); // Delay removal for 400ms (match CSS transition)

    // Store only the remove timer for manual close
    activeTimers.current[id] = { fadeTimer: null, removeTimer };
  };

  return (
    <MessageContext.Provider
      value={{ messages, addMessage, removeMessage, fadingMessages }}
    >
      {children}
    </MessageContext.Provider>
  );
};

export { MessageContext, MessageProvider };
