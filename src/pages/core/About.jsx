import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function About() {
  useEffect(() => {
    document.title = "About";
  }, []);

  return (
    <>
      <header>
        <h1>About</h1>
      </header>
      <section>
        <p>
          This is a simple web application built with Flask to showcase and host
          personal projects.
        </p>
        <p>
          Each project featured here is the result of curiosity and continuous
          learning. From small-scale utilities to larger, more complex
          applications, the emphasis is always on functionality, efficiency, and
          user experience. The journey of development often includes challenges
          and problem-solving, making every completed project a step forward in
          mastering new technologies.
        </p>
        <p>
          Beyond just coding, this hub is also about collaboration and
          knowledge-sharing. Engaging with the developer community, receiving
          feedback, and iterating on ideas help refine skills and expand
          perspectives. Whether you're here to browse projects, gain
          inspiration, or collaborate, welcome to this evolving digital space
          where ideas come to life.
        </p>
      </section>

      <footer>
        <p>&copy; 2025 Santiago Romagosa</p>
        <p className="policy-links">
          <Link to="/privacy" className="text-color">Privacy Policy</Link> |{" "}
          <Link to="/cookie-policy" className="text-color">Cookie Policy</Link>
        </p>
      </footer>
    </>
  );
}
