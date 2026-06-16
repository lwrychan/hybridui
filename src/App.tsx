import { useEffect, useState, useRef, useLayoutEffect } from "react";
import reactLogo from "./assets/react.svg";
import kphSignSvg from "./assets/speed-limits/kph/kph-90.svg";
import mphSignSvg from "./assets/speed-limits/mph/mph-55.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

// FONTS
import "@fontsource/overpass/500.css";
import "@fontsource/overpass-mono/500.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/source-sans-3/500.css";
import "@fontsource/inter/500.css";
// import "@fontsource/inter-tight/300.css";
import "@fontsource/inter-tight/500.css";

import { listen } from "@tauri-apps/api/event";




function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  const [maxRange, setMaxRange] = useState(0);
  const [currentRange, setCurrentRange] = useState(0);

  const [speedKph, setSpeedKph] = useState(0);
  const [speedMph, setSpeedMph] = useState(0);

  const minSpeed = 0;
  const maxSpeed = 180;
  const arcProgress = Math.min(Math.max((speedKph - minSpeed) / (maxSpeed - minSpeed), 0), 1);
  const arcDashOffset = 1 - arcProgress;

  // Arc geometry (240° sweep centered on top)
  const arcStart = -120; // degrees
  const arcEnd = 120; // degrees
  const svgSize = 430;
  const center = svgSize / 2;
  const radius = 200;

  function polar(cx: number, cy: number, r: number, angleDeg: number) {
    const a = (angleDeg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  }

  function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
    const start = polar(cx, cy, r, startAngle);
    const end = polar(cx, cy, r, endAngle);
    const largeArcFlag = Math.abs(endAngle - startAngle) <= 180 ? 0 : 1;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
  }

  const markerCount = 10; // 0..180 in 20 increments
  const markers = Array.from({ length: markerCount }, (_, i) => (i * (maxSpeed / (markerCount - 1))));

  // refs and state for measuring and positioning marker labels so the nearest gap
  // between outer tick and label is equal for all markers
  const labelRefs = useRef<Array<SVGTextElement | null>>([]);
  const defaultLabelGap = 28; // px gap from outer tick to label edge (approx)
  const tickOuterR = radius + 24;
  const arcRadius = radius + 3; // center arc on the middle of the marker line
  const [labelRadii, setLabelRadii] = useState<number[]>(markers.map(() => tickOuterR + defaultLabelGap));

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  // async function getMaxRange() {
  //   await invoke("get_max_range").then((range: number) => {
  //     setMaxRange(range);
  //   });
  // }

  useEffect(() => {
    listen<number>("speed-kph", (event) => {
      setSpeedKph(event.payload)
    });
    listen<number>("speed-mph", (event) => {
      setSpeedMph(event.payload)
    });
  }, []);

  // After the SVG text elements mount, measure their bounding boxes and
  // position them radially so the closest point of each label is a fixed
  // distance from the corresponding outer tick.
  useLayoutEffect(() => {
    const desiredGap = 28; // px gap between outer tick end and closest part of label
    const newRadii = markers.map((_, i) => {
      const el = labelRefs.current[i];
      const t = i / (markers.length - 1);
      const angle = arcStart + t * (arcEnd - arcStart);
      const a = (angle - 90) * (Math.PI / 180);
      if (!el) return tickOuterR + desiredGap;
      const bbox = el.getBBox();
      // project half the bbox onto the radial direction to approximate nearest edge
      const proj = Math.abs(Math.cos(a)) * (bbox.width / 2) + Math.abs(Math.sin(a)) * (bbox.height / 2);
      return tickOuterR + desiredGap + proj;
    });
    // only update if values changed to avoid rerender loops
    let changed = false;
    for (let i = 0; i < newRadii.length; i++) {
      if (Math.abs((labelRadii[i] || 0) - newRadii[i]) > 0.5) {
        changed = true;
        break;
      }
    }
    if (changed) setLabelRadii(newRadii);
    // re-run when speeds change or markers count changes
  }, [markers.length, speedKph, speedMph]);

  return (
    <main className="container">
      <div className="dashboard-container">
        <div className="speed-container">
          <div className="speed-circle-outer-container">
            <div className="speed-arc-wrapper">
              <svg className="speed-arc" viewBox={`0 0 ${svgSize} ${svgSize}`} aria-hidden="true">
                <path
                  className="speed-arc-track"
                  d={describeArc(center, center, arcRadius, arcStart, arcEnd)}
                />
                <path
                  className="speed-arc-progress"
                  d={describeArc(center, center, arcRadius, arcStart, arcEnd)}
                  pathLength="1"
                  style={{ strokeDashoffset: arcDashOffset }}
                />

                {/* markers and labels */}
                {markers.map((val, i) => {
                  const t = i / (markers.length - 1);
                  const angle = arcStart + t * (arcEnd - arcStart);
                  const tickInnerR = radius - 18;
                  const tickOuterR = radius + 24;
                  const tickInner = polar(center, center, tickInnerR, angle);
                  const tickOuter = polar(center, center, tickOuterR, angle);
                  // place labels at a fixed gap from the outer tick so all labels are evenly spaced
                  const labelGap = 28; // px distance from outer tick
                  const labelPos = polar(center, center, tickOuterR + labelGap, angle);
                  return (
                    <g key={`m-${i}`} className="speed-arc-marker">
                      <line x1={tickInner.x} y1={tickInner.y} x2={tickOuter.x} y2={tickOuter.y} className="speed-arc-tick" />
                      <text
                        ref={(el) => (labelRefs.current[i] = el)}
                        x={labelRadii[i] ? polar(center, center, labelRadii[i], angle).x : labelPos.x}
                        y={labelRadii[i] ? polar(center, center, labelRadii[i], angle).y : labelPos.y}
                        className="speed-arc-mark-label"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {Math.round(val)}
                      </text>
                    </g>
                  );
                })}
              </svg>

            </div>
            <div className="circle-elements-container">
              <div className="range-info-container">
                <div className="range-progress-bar range-outer" />
                <div className="range-progress-bar range-inner" style={{ width: `${200 / 300 * 16}rem` }} />
                <span className="range-info est-range">
                  200
                </span>
              </div>
              <div className="kph-container">
                <div className="speed-display-with-sign">
                  <span className="speed-kph">
                    <h1 className="display-speed-kph">
                      {speedKph}
                    </h1>
                  </span>
                  <img src={kphSignSvg} className="speed-limit-sign kph-sign" />
                </div>
                <span className="kph-unit-label">
                  km/h
                </span>
              </div>
              <div className="mph-container">
                <div className="speed-display-with-sign">
                  <span className="speed-mph">
                    <h1 className="display-speed-mph">
                      {speedMph}
                    </h1>
                    <span className="mph-unit-label">
                      mph
                    </span>
                  </span>
                  <img src={mphSignSvg} className="speed-limit-sign mph-sign" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
