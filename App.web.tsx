import React, { useEffect, useRef, useState } from "react";
import { BrowserProvider, Eip1193Provider, verifyMessage } from "ethers";

import { styles } from "./src/web/styles";

type Wallet = Eip1193Provider & {
  on?: (event: string, callback: () => void) => void;
  removeListener?: (event: string, callback: () => void) => void;
};
const wallet = () => (window as Window & { ethereum?: Wallet }).ethereum;

import Community from "./src/Application";

export default function App() {
  const [community, setCommunity] = useState(false);
  const [address, setAddress] = useState("");
  const [proof, setProof] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const revision = useRef(0);

  useEffect(() => {
    const provider = wallet();
    function reset() {
      revision.current++;
      setAddress("");
      setProof("");
      setStatus("Wallet changed. Connect again to continue.");
    }
    const events = ["accountsChanged", "chainChanged", "disconnect"];
    events.forEach((event) => provider?.on?.(event, reset));
    return () => events.forEach((event) => provider?.removeListener?.(event, reset));
  }, []);

  async function pledge() {
    const provider = wallet();
    if (!provider) {
      setStatus(
        "Open this site in an Ethereum wallet browser or enable a browser wallet extension.",
      );
      return;
    }
    const current = revision.current;
    setBusy(true);
    setStatus("");
    try {
      const browser = new BrowserProvider(provider);
      const signer = await browser.getSigner();
      const account = await signer.getAddress();
      if (current !== revision.current) return;
      if (account !== address) {
        setAddress(account);
        setProof("");
        return;
      }
      const message = [
        "BloodLink donor pledge",
        "I pledge to support voluntary blood donation in my community.",
        "Site: " + window.location.origin,
        "Wallet: " + account,
        "Issued: " + new Date().toISOString(),
        "Nonce: " + crypto.randomUUID(),
      ].join("\n");
      const signature = await signer.signMessage(message);
      if (current !== revision.current) return;
      if (verifyMessage(message, signature) !== account) throw new Error("Signature mismatch");
      setProof(JSON.stringify({ address: account, message, signature }, null, 2));
      setStatus("Signature verified. Your pledge is ready to save.");
    } catch (error) {
      if (current === revision.current)
        setStatus(
          (error as { code?: string }).code === "ACTION_REJECTED"
            ? "Wallet request declined. You can try again."
            : "Wallet request failed. Check your wallet and try again.",
        );
    } finally {
      setBusy(false);
    }
  }

  if (community)
    return (
      <div className="community-shell">
        <style>{styles}</style>
        <header>
          <button onClick={() => setCommunity(false)}>← BloodLink home</button>
        </header>
        <div className="community-content">
          <Community />
        </div>
      </div>
    );
  return (
    <main className="bloodlink">
      <style>{styles}</style>
      <header>
        <strong>
          <span className="mark">+</span> BloodLink
        </strong>
        <a href="#pledge">Donor pledge ↗</a>
      </header>
      <section className="hero">
        <div className="intro">
          <h1>
            Give blood.
            <br />
            <em>Stay connected.</em>
          </h1>
          <p>Find donors, post a blood request, and discover donation camps in your community.</p>
          <button onClick={() => setCommunity(true)}>
            Open community <span>→</span>
          </button>
        </div>
        <article id="pledge">
          <div className="cardtop">
            <span className="drop" aria-hidden="true" />
            <span>BloodLink / Web3</span>
          </div>
          <h2>Donor pledge</h2>
          <p>
            Sign a personal commitment to support voluntary blood donation. Your wallet creates a
            free, downloadable proof.
          </p>
          {address && (
            <p className="account">
              Connected · {address.slice(0, 6)}…{address.slice(-4)}
            </p>
          )}
          {proof ? (
            <a
              className="action"
              download="bloodlink-pledge.json"
              href={"data:application/json;charset=utf-8," + encodeURIComponent(proof)}
            >
              Save signed pledge ↓
            </a>
          ) : (
            <button disabled={busy} onClick={pledge}>
              {busy ? "Waiting for wallet…" : address ? "Sign donor pledge" : "Connect wallet"}{" "}
              <span>↗</span>
            </button>
          )}
          <small role="status">{status || "No gas fee · No health information"}</small>
        </article>
      </section>
      <footer>
        BloodLink <span>Community blood donation</span>
      </footer>
    </main>
  );
}
