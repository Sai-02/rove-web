"use client";
import { ArrowUpRight, X, Layers } from "lucide-react";
import { useRef } from "react";

const stories = [
  {
    section: "Explains",
    title: "How does tap-to-pay actually work?",
    source:
      "https://www.emvco.com/news-publications/emvco-launches-new-testing-process-to-support-the-use-of-taptomobile-devices-for-contactless-payment-acceptance/",
    credit: "EMVCo",
    copy: [
      "That tiny gap between your card and the reader matters. Near-field communication, or NFC, lets them exchange payment information over a very short distance.",
      "Try to picture the same checkout with a phone acting as the terminal. Its antenna can sit in a different spot, so where you hold your card matters too. That’s why payment tests check both distance and position.",
    ],
  },
  {
    section: "Tech news",
    title: "Could ocean waves power AI?",
    source:
      "https://www.datacenterdynamics.com/en/news/panthalassa-raises-250m-to-fund-wave-powered-floating-data-centers/",
    credit: "Data Center Dynamics",
    copy: [
      "A wave rises, water flows into a pressurised reservoir and a turbine turns. On Panthalassa’s floating test vessel, that motion makes electricity.",
      "Usually the next challenge would be getting electricity back to shore. Panthalassa is testing a different idea. Put computing chips on board, run AI tasks at sea and send the results back as data.",
    ],
  },
  {
    section: "Tech news",
    title: "Building a quantum computer with light",
    source: "https://www.quandela.com/products-and-services/ascella/",
    credit: "Quandela",
    copy: [
      "Imagine sending individual particles of light through a maze where you can adjust the paths. That’s the idea behind Quandela’s Ascella prototype.",
      "A source produces photons one at a time. They’re timed to arrive together at an optical chip, where their paths can interfere. Detectors count photons at the exits. Repeat the experiment and a pattern of outcomes emerges.",
    ],
  },
];
function Story({ index }: { index: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const story = stories[index];
  return (
    <article>
      <button className="cover" onClick={() => ref.current?.showModal()} aria-haspopup="dialog">
        <span className="story-art" style={{ backgroundPosition: index * 50 + "% 24%" }} />
        <span className="story-label">
          <Layers size={15} />
          {story.section}
        </span>
        <span className="story-title">
          {story.title}
          <ArrowUpRight aria-hidden />
        </span>
      </button>
      <dialog
        ref={ref}
        aria-labelledby={"story-" + index}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div>
          <div className="spread">
            <strong className="eyebrow">Rove · {story.section}</strong>
            <button aria-label="Close story" onClick={() => ref.current?.close()}>
              <X />
            </button>
          </div>
          <h2 id={"story-" + index}>{story.title}</h2>
          {story.copy.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <a href={story.source} target="_blank" rel="noopener noreferrer">
            Source · {story.credit} <ArrowUpRight size={17} />
          </a>
        </div>
      </dialog>
    </article>
  );
}
export function Stories() {
  return (
    <div className="covers">
      {stories.map((story, i) => (
        <Story key={story.title} index={i} />
      ))}
    </div>
  );
}
