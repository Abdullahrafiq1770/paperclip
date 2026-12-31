import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { DEFAULT_CONFIG } from "../src/config.js";
import { buildSnapshot } from "../src/model.js";
import { Desktop } from "../src/ui/Desktop.js";
import { sampleData } from "./sample.js";

const media = matchMedia("(prefers-color-scheme: dark)");
const readDark = () => {
  const theme = document.documentElement.dataset.theme;
  return theme ? theme === "dark" : media.matches;
};

function Preview() {
  const [dark, setDark] = useState(readDark);
  const [note, setNote] = useState(false);
  const snapshot = useMemo(() => {
    const now = new Date();
    return buildSnapshot(sampleData(now), DEFAULT_CONFIG, now);
  }, []);
  useEffect(() => {
    const update = () => setDark(readDark());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    media.addEventListener("change", update);
    return () => { observer.disconnect(); media.removeEventListener("change", update); };
  }, []);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(false), 3_500);
    return () => clearTimeout(timer);
  }, [note]);
  return (
    <>
      <Desktop
        snapshot={snapshot} failed={[]} freshAt={null} loading={false} dark={dark} sample
        linkFor={() => ({ href: "#", onClick: (event) => { event.preventDefault(); setNote(true); } })}
        onRefresh={() => {}}
      />
      <div role="status" style={{ position: "fixed", zIndex: 99, left: 0, right: 0, bottom: 118, textAlign: "center", pointerEvents: "none", font: "14px system-ui, sans-serif" }}>
        {note && <span style={{ background: "#12201b", color: "#fff", padding: "10px 16px", borderRadius: 12 }}>This is sample data. In Paperclip, this opens the item.</span>}
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Preview />);
