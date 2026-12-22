"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

const servers = ["A", "B", "C"] as const;

export function RequestSimulator() {
  const [counts, setCounts] = useState([0, 0, 0]);
  const [offline, setOffline] = useState(false);
  const [last, setLast] = useState<number | null>(null);
  const [next, setNext] = useState(0);
  const [request, setRequest] = useState(0);

  function sendRequest() {
    let target = next;
    if (offline && target === 1) target = 2;
    setCounts(previous => previous.map((count, index) => index === target ? count + 1 : count));
    setLast(target);
    setNext((target + 1) % servers.length);
    setRequest(previous => previous + 1);
  }

  return <figure className={styles.simulator}>
    <figcaption>Try it: send requests with round robin</figcaption>
    <p>Send a request to see the balancer choose the next healthy server. Take server B offline to see it skipped.</p>
    <svg className={styles.simulatorGraphic} viewBox="0 0 680 260" role="img" aria-label={`Client sends requests through a load balancer to servers A, B, and C. Server B is ${offline ? "offline" : "healthy"}. ${last === null ? "No requests sent yet." : `Last request went to server ${servers[last]}.`}`}>
      <path className={styles.simulatorLine} d="M 144 130 H 260" />
      {servers.map((server, index) => <path key={server} className={styles.simulatorLine} d={`M 408 130 C 455 130, 458 ${50 + index * 80}, 510 ${50 + index * 80}`} />)}
      {last !== null && <g key={request} aria-hidden="true">
        <path className={styles.requestPacket} pathLength="100" d="M 144 130 H 260" />
        <path className={`${styles.requestPacket} ${styles.requestBackend}`} pathLength="100" d={`M 408 130 C 455 130, 458 ${50 + last * 80}, 510 ${50 + last * 80}`} />
      </g>}
      <rect className={styles.simulatorBox} x="18" y="100" width="126" height="60" rx="12" />
      <text x="81" y="126" textAnchor="middle" className={styles.simulatorTitle}>Client</text>
      <text x="81" y="146" textAnchor="middle" className={styles.simulatorSub}>Sends request</text>
      <rect className={styles.simulatorBalancer} x="260" y="93" width="148" height="74" rx="12" />
      <text x="334" y="122" textAnchor="middle" className={styles.simulatorTitle}>Load balancer</text>
      <text x="334" y="143" textAnchor="middle" className={styles.simulatorSub}>Round robin</text>
      {servers.map((server, index) => <g key={server}>
        <rect className={`${styles.simulatorBox} ${last === index ? styles.simulatorSelected : ""} ${offline && index === 1 ? styles.simulatorOffline : ""}`} x="510" y={22 + index * 80} width="150" height="56" rx="12" />
        <text x="585" y={45 + index * 80} textAnchor="middle" className={styles.simulatorTitle}>Server {server}</text>
        <text x="585" y={64 + index * 80} textAnchor="middle" className={styles.simulatorSub}>{offline && index === 1 ? "Offline" : `${counts[index]} requests`}</text>
      </g>)}
    </svg>
    <p className={styles.simulatorStatus} aria-live="polite">{last === null ? "Ready to send the first request." : `Request ${request} was routed to server ${servers[last]}.`} {offline ? "Server B is offline and will be skipped." : "All servers are healthy."}</p>
    <div className={styles.walkthroughControls}>
      <button type="button" onClick={sendRequest}>Send request</button>
      <button type="button" aria-pressed={offline} onClick={() => setOffline(value => !value)}>{offline ? "Restore server B" : "Take server B offline"}</button>
      <button type="button" onClick={() => { setCounts([0, 0, 0]); setLast(null); setNext(0); setRequest(0); setOffline(false); }}>Reset</button>
    </div>
  </figure>;
}
