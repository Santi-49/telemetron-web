import { useContext } from "react";
import { DataContext } from "../DataContext";
import LiveFeatures from "./LiveFeatures";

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
