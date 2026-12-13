"use client";
import { Sun, Moon, Monitor } from "lucide-react";
import { useState, useEffect } from "react";
export function Theme() {
  const [choice, setChoice] = useState("system");
  useEffect(() => {
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      setChoice(root.dataset.theme || "system");
      if (root.dataset.theme === "system") root.classList.toggle("dark", system.matches);
    };
    sync();
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);
  return (
    <div className="themes" role="group" aria-label="Appearance">
      {[Sun, Moon, Monitor].map((Icon, i) => {
        const mode = ["light", "dark", "system"][i];
        return (
          <button
            key={mode}
            type="button"
            aria-label={mode + " theme"}
            title={mode + " theme"}
            aria-pressed={choice === mode}
            onClick={() => {
              document.documentElement.dataset.theme = mode;
              document.documentElement.classList.toggle(
                "dark",
                mode === "dark" ||
                  (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches),
              );
              setChoice(mode);
              try {
                localStorage.setItem("rove-theme", mode);
              } catch {
                /* Private browsing */
              }
            }}
          >
            <Icon size={16} />
          </button>
        );
      })}
    </div>
  );
}
