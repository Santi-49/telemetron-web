import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    document.title = "Home - My App";
  }, []);

  return (
    <header>
      <h1>Home</h1>
    </header>
  );
}
