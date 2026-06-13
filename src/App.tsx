import { useEffect, useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

// FONTS
import "@fontsource/overpass/500.css";
import "@fontsource/overpass-mono/500.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/source-sans-3/500.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter-tight/300.css";

import { listen } from "@tauri-apps/api/event";




function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  const [speedKph, setSpeedKph] = useState(0);
  const [speedMph, setSpeedMph] = useState(0);

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  useEffect(() => {
    listen<number>("speed-kph", (event) => {
      setSpeedKph(event.payload)
    });
    listen<number>("speed-mph", (event) => {
      setSpeedMph(event.payload)
    });
  }, []);

  return (
    <main className="container">
      <div className="dashboard-container">
        <div className="speed-container">
          {/* <svg className="speed-arc" viewBox="0 0 120 120">
            <circle cx={60} cy={120} r={45} />
            <circle className="speed-arc-inner" cx={60} cy={120} r={45} />
          </svg> */}
          <div className="speed-circle-outer-container">
            <div className="speed-circle-container">
              <div className="circle-elements-container">
                <span className="speed-kph-container">
                  <h1 className="display-speed-kph">
                    {speedKph}
                  </h1>
                </span>
                <span className="kph-unit-label">
                  km/h
                </span>
                <span className="speed-limit-mph">
                  <h1 className="display-speed-mph">
                    {speedMph}
                  </h1>
                  <span className="mph-unit-label">
                    mph
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
