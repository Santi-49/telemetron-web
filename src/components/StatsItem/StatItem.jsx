import React, { useContext, useRef, useEffect, useState, use } from "react";
import { DataContext } from "components/DataContext.jsx";
import "./StatItem.css";

export default function StatItem({ data_id }) {
  const statItemData = useContext(DataContext).statItemData;
  const containerRef = useRef(null);
  const numberRef = useRef(null);
  const [title, setTitle] = useState("Loading...");
  const [value, setValue] = useState(0);


  useEffect(() => {
    if (statItemData && statItemData[data_id]) {
      const { title, value } = statItemData[data_id]
      setTitle(title);
      setValue(value);
    }
  }, [statItemData]);

  const [fontSize, setFontSize] = useState(50); // starting size for number
  const [dispValue, setDispValue] = useState(0);

  useEffect(() => {
    if (value && dispValue === 0) {
      setDispValue(value);
      return;
    }
    const interval = setInterval(() => {
      setDispValue((prev) => {
        if (prev < value) {
          return Math.min(prev + 1, value);
        } else if (prev > value) {
          return Math.max(prev - 1, value);
        } else {
          clearInterval(interval);
          return value;
        }
      });
    }, Math.max(1, 1000 / Math.abs(value - dispValue)**1.3 )); // Adjust interval dynamically

    return () => clearInterval(interval);
  }, [value, dispValue]);

  useEffect(() => {
    const container = containerRef.current;
    const text = numberRef.current;

    const resize = (start_size) => {
      if (!container || !text) return;

      let size = start_size;
      text.style.fontSize = `${size}px`;

      // Reduce font size until it fits the container
      while (
        (text.scrollWidth + 5 > container.clientWidth*0.6 || text.scrollHeight + 5 > container.clientHeight*0.6) &&
        size > 0.5
      ) {
        size -= 1;
        text.style.fontSize = `${size}px`;
      }

      setFontSize(size);
    };
    setTimeout(() => resize(50), 100);

    const observer = new ResizeObserver(() => resize(50));
    observer.observe(container);
    
    return () => observer.disconnect();
  }, [title, value]);

  return (
    <div className="stat-item" ref={containerRef}>
      <h3 style={{ fontSize: `${fontSize * 0.5}px` }}>{title}</h3> {/* 40% of number size */}
      <p ref={numberRef} style={{ fontSize: `${fontSize}px` }}>{dispValue}</p>
    </div>
  );
}
