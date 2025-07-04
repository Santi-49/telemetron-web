import { useEffect } from "react";

export default function Live() {
  useEffect(() => {
    document.title = "Live Stream";
  }, []);

  return (
    <header>
      <h1>Live Stream</h1>
    </header>
  );
}
