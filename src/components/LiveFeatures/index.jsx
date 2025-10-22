import { useContext } from "react";
import { DataContext } from "../DataContext";
import LiveFeatures from "./LiveFeatures";

/**
 * A wrapper component that connects the `LiveFeatures` component to the `DataContext`.
 * It retrieves the specific content, title, and font size for a feature based on a provided `id`
 * from the `livefeature` object in the context. This allows `LiveFeatures` to be used
 * dynamically in layouts like GridStack.
 *
 * @param {object} props - The component props.
 * @param {string} props.id - The unique identifier for the live feature to be displayed.
 * @returns {React.ReactElement} The `LiveFeatures` component populated with data from the context.
 */
export default function WrappedLiveFeatures({ id }) {
  // Get data from context
  const context = useContext(DataContext);
  const content = context?.livefeature[id].component || null;
  const title = context?.livefeature[id].title;
  const fontSize = context?.livefeature[id].fontSize || "1rem";

  return (
    <LiveFeatures
      title={title}
      content={content}
      renderContent={!!content}
      fontSize={fontSize}
    />
  );
}
