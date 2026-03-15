"use client";
import { useState, useRef } from "react";

const STEPS = { UPLOAD: "upload", PICK: "pick", RATE: "rate", POINTS: "points", RESULT: "result" };

const StarRating = ({ value, onChange }) => (
  <div style={{ display: "flex", gap: "4px" }}>
    {[1, 2, 3, 4, 5].map((s) => (
      <button
        key={s}
        onClick={() => onChange(s)}
        style={{
          background: "none", border: "none", cursor: "pointer",
          fontSize: "2.4rem", padding: "0 2px",
          color: s <= value ? (value <= 2 ? "#ff4444" : value === 3 ? "#FFB627" : "#4ade80") : "#1e1e1e",
          transform: s <= value ? "scale(1.12)" : "scale(1)",
          transition: "all 0.15s",
        }}
      >★</button>
    ))}
  </div>
);

const starMeta = [
  null,
  { word: "Awful", sub: "Blunt & chronological — what broke and when" },
  { word: "Bad", sub: "Specific failures — what didn't work and why" },
  { word: "Okay", sub: "Honest both ways — good and bad" },
  { word: "Good", sub: "Positive with one honest caveat" },
  { word: "Love it", sub: "Enthusiastic & specific — make it trustworthy" },
];

export default function ReviewWriter() {
  const [step, setStep] = useState(STEPS.UPLOAD);
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState("");
  const [stars, setStars] = useState(0);
  const [pts, setPts] = useState(["", "", ""]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [copiedReview, setCopiedReview] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef();

  const accent = stars === 0 ? "#FF6B35" : stars <= 2 ? "#ff4444" : stars === 3 ? "#FFB627" : "#4ade80";
  const isNeg = stars <= 2 && stars > 0;
  const isMix = stars === 3;
  const isPos = stars >= 4;

  const promptQ = !stars ? "" : isNeg ? "What didn't work?" : isPos ? "What did you like?" : "What was good and bad?";
  const hints = isNeg
    ? ["e.g. Stopped working after a month", "e.g. Felt cheap, broke on first use", "e.g. Didn't fit as described"]
    : isMix
    ? ["e.g. Does the job but barely", "e.g. Quality could be better for the price", "e.g. Decent but expected more"]
    : ["e.g. Worked perfectly right out of the box", "e.g. Way better quality than I expected", "e.g. My kid uses it every single day"];

  const toBase64 = (f) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(",")[1]);
      r.onerror = rej;
      r.readAsDataURL(f);
    });

  const handleFile = async (file) => {
    if (!file?.type.startsWith("image/")) { setError("Images only."); return; }
    setError(""); setLoading(true); setLoadingMsg("Scanning your screenshot...");
    try {
      const b64 = await toBase64(file);
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageData: b64, mimeType: file.type }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); setLoading(false); return; }
      if (!data.products?.length) { setError("No products found. Try the 'Review Your Purchases' screen."); setLoading(false); return; }
      setProducts(data.products);
      setStep(STEPS.PICK);
    } catch (e) { setError("Couldn't read image. Try again."); }
    setLoading(false);
  };

  const updatePt = (i, v) => { const n = [...pts]; n[i] = v; setPts(n); };

  const generate = async () => {
    const filled = pts.filter((p) => p.trim());
    if (!filled.length) { setError("Add at least one point."); return; }
    if (!stars) { setError("Set a star rating."); return; }
    setError(""); setLoading(true); setLoadingMsg("Writing your review..."); setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: selected, stars, points: filled }),
      });
      const data = await res.json();
      setResult(data);
      setStep(STEPS.RESULT);
    } catch (e) { setError("Generation failed. Try again."); }
    setLoading(false);
  };

  const copy = (text, setter) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  const reset = () => { setStep(STEPS.UPLOAD); setProducts([]); setSelected(""); setStars(0); setPts(["", "", ""]); setResult(null); setError(""); };
  const goBack = (s) => { setStep(s); setError(""); };

  // Styles
  const inp = { width: "100%", background: "#0d0d0d", border: "1px solid #1e1e1e", borderRadius: "8px", color: "#f0f0f0", fontFamily: "'DM Mono',monospace", fontSize: "0.88rem", padding: "12px 14px", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" };
  const lbl = (c) => ({ display: "block", fontSize: "0.62rem", letterSpacing: "0.15em", color: c || accent, textTransform: "uppercase", marginBottom: "8px", fontFamily: "'DM Mono',monospace", transition: "color 0.3s" });
  const primaryBtn = (disabled) => ({ width: "100%", padding: "15px", borderRadius: "8px", border: "none", background: disabled ? "#1a1a1a" : accent, color: disabled ? "#333" : "#080808", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "0.9rem", cursor: disabled ? "not-allowed" : "pointer", letterSpacing: "0.05em", textTransform: "uppercase", transition: "all 0.3s" });
  const ghostBtn = (c) => ({ padding: "11px 16px", borderRadius: "7px", border: `1px solid ${c || "#222"}`, background: "transparent", color: c || "#444", fontFamily: "'DM Mono',monospace", fontSize: "0.72rem", letterSpacing: "0.1em", cursor: "pointer", textTransform: "uppercase", transition: "all 0.2s" });

  return (
    <div style={{ fontFamily: "'DM Mono',monospace", background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .fi{animation:fadeUp 0.3s ease}
      `}</style>

      <div style={{ width: "100%", maxWidth: "540px" }}>

        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <div style={{ fontSize: "0.6rem", letterSpacing: "0.2em", color: "#FF6B35", textTransform: "uppercase", marginBottom: "10px" }}>◈ Amazon Review Writer</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "clamp(1.9rem,5vw,2.7rem)", color: "#f0f0f0", margin: 0, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            Reviews people<br />actually read.<br />
            <span style={{ color: accent, transition: "color 0.3s" }}>In your voice.</span>
          </h1>
        </div>

        {/* UPLOAD */}
        {step === STEPS.UPLOAD && (
          <div className="fi">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => fileRef.current.click()}
              style={{ border: `2px dashed ${dragOver ? "#FF6B35" : "#1e1e1e"}`, borderRadius: "12px", padding: "60px 30px", textAlign: "center", cursor: "pointer", background: dragOver ? "#FF6B3508" : "#0a0a0a", transition: "all 0.2s" }}
            >
              <div style={{ fontSize: "3rem", marginBottom: "14px" }}>📱</div>
              <div style={{ color: "#f0f0f0", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "8px" }}>Drop your Amazon screenshot</div>
              <div style={{ color: "#333", fontSize: "0.75rem", lineHeight: 1.7 }}>"Review Your Purchases" screen works best<br />Tap to browse files</div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
            </div>
            {loading && (
              <div style={{ textAlign: "center", marginTop: "24px", color: "#FF6B35", fontSize: "0.78rem" }}>
                <div style={{ width: "18px", height: "18px", border: "2px solid #FF6B3530", borderTopColor: "#FF6B35", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 10px" }} />
                {loadingMsg}
              </div>
            )}
            {error && <div style={{ color: "#ff4444", fontSize: "0.75rem", marginTop: "14px", textAlign: "center" }}>✕ {error}</div>}
          </div>
        )}

        {/* PICK */}
        {step === STEPS.PICK && (
          <div className="fi">
            <div style={lbl("#FF6B35")}>{products.length} product{products.length !== 1 ? "s" : ""} found — pick one to review</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "24px" }}>
              {products.map((p, i) => (
                <button key={i} onClick={() => setSelected(p)} style={{ background: selected === p ? "#FF6B3514" : "#0d0d0d", border: `1px solid ${selected === p ? "#FF6B35" : "#1e1e1e"}`, borderRadius: "8px", padding: "14px 16px", cursor: "pointer", color: selected === p ? "#FF6B35" : "#666", fontFamily: "'DM Mono',monospace", fontSize: "0.82rem", textAlign: "left", transition: "all 0.2s", lineHeight: 1.4 }}>
                  <span style={{ marginRight: "8px" }}>{selected === p ? "◈" : "○"}</span>{p}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={reset} style={ghostBtn()}>← New Image</button>
              <button onClick={() => { if (selected) goBack(STEPS.RATE); else setError("Pick a product first."); }} style={{ ...primaryBtn(!selected), flex: 1 }}>Continue →</button>
            </div>
            {error && <div style={{ color: "#ff4444", fontSize: "0.75rem", marginTop: "12px" }}>✕ {error}</div>}
          </div>
        )}

        {/* RATE */}
        {step === STEPS.RATE && (
          <div className="fi" style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ background: "#0d0d0d", border: "1px solid #1e1e1e", borderRadius: "8px", padding: "12px 16px" }}>
              <div style={{ fontSize: "0.58rem", color: "#333", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "4px" }}>Reviewing</div>
              <div style={{ color: "#f0f0f0", fontSize: "0.85rem", lineHeight: 1.4 }}>{selected}</div>
            </div>
            <div>
              <div style={lbl()}>How many stars?</div>
              <StarRating value={stars} onChange={setStars} />
              {stars > 0 && (
                <div style={{ marginTop: "10px" }}>
                  <div style={{ color: accent, fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "1rem", transition: "color 0.3s" }}>{starMeta[stars].word}</div>
                  <div style={{ color: "#444", fontSize: "0.72rem", marginTop: "3px" }}>{starMeta[stars].sub}</div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => goBack(STEPS.PICK)} style={ghostBtn()}>← Back</button>
              <button onClick={() => { if (stars) goBack(STEPS.POINTS); else setError("Tap a star rating."); }} style={{ ...primaryBtn(!stars), flex: 1 }}>Continue →</button>
            </div>
            {error && <div style={{ color: "#ff4444", fontSize: "0.75rem" }}>✕ {error}</div>}
          </div>
        )}

        {/* POINTS */}
        {step === STEPS.POINTS && (
          <div className="fi" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ background: "#0d0d0d", border: `1px solid ${accent}30`, borderRadius: "8px", padding: "12px 16px", display: "flex", gap: "12px", alignItems: "center" }}>
              <div style={{ fontSize: "1.4rem" }}>{stars <= 2 ? "💢" : stars === 3 ? "🤔" : "✅"}</div>
              <div>
                <div style={{ color: accent, fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.9rem" }}>{starMeta[stars].word} — {stars}/5 stars</div>
                <div style={{ color: "#444", fontSize: "0.7rem", marginTop: "2px" }}>{selected.length > 45 ? selected.slice(0, 45) + "…" : selected}</div>
              </div>
            </div>
            <div>
              <div style={lbl()}>{promptQ} <span style={{ color: "#333" }}>(1–3 things)</span></div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <div style={{ color: pts[i].trim() ? accent : "#2a2a2a", fontSize: "0.8rem", fontWeight: 700, minWidth: "18px", transition: "color 0.2s" }}>{i + 1}</div>
                    <input
                      style={{ ...inp, flex: 1, opacity: i > 0 && !pts[i - 1].trim() ? 0.35 : 1 }}
                      disabled={i > 0 && !pts[i - 1].trim()}
                      value={pts[i]}
                      onChange={(e) => updatePt(i, e.target.value)}
                      placeholder={hints[i]}
                      onFocus={(e) => (e.target.style.borderColor = accent)}
                      onBlur={(e) => (e.target.style.borderColor = "#1e1e1e")}
                    />
                  </div>
                ))}
              </div>
              <div style={{ color: "#2a2a2a", fontSize: "0.65rem", marginTop: "10px", fontStyle: "italic" }}>More specific = more helpful = higher helpfulness rating</div>
            </div>
            {error && <div style={{ color: "#ff4444", fontSize: "0.75rem" }}>✕ {error}</div>}
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => goBack(STEPS.RATE)} style={ghostBtn()}>← Back</button>
              <button onClick={generate} disabled={loading || !pts[0].trim()} style={{ ...primaryBtn(loading || !pts[0].trim()), flex: 1 }}>
                {loading ? loadingMsg : "Generate Review →"}
              </button>
            </div>
          </div>
        )}

        {/* RESULT */}
        {step === STEPS.RESULT && result && (
          <div className="fi" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ background: "#0d0d0d", border: `1px solid ${accent}30`, borderRadius: "10px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                <div style={{ fontSize: "0.6rem", letterSpacing: "0.15em", color: accent, textTransform: "uppercase" }}>◈ Title <span style={{ color: "#333" }}>(Amazon title field)</span></div>
                <button onClick={() => copy(result.title, setCopiedTitle)} style={ghostBtn(accent)}>{copiedTitle ? "✓ Copied" : "Copy"}</button>
              </div>
              <div style={{ color: "#f0f0f0", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "1rem", lineHeight: 1.3 }}>{result.title}</div>
            </div>
            <div style={{ background: "#0d0d0d", border: `1px solid ${accent}30`, borderRadius: "10px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <div style={{ fontSize: "0.6rem", letterSpacing: "0.15em", color: accent, textTransform: "uppercase" }}>◈ Review <span style={{ color: "#333" }}>(review body)</span></div>
                <button onClick={() => copy(result.review, setCopiedReview)} style={ghostBtn(accent)}>{copiedReview ? "✓ Copied" : "Copy"}</button>
              </div>
              <p style={{ color: "#d0d0d0", fontSize: "0.88rem", lineHeight: 1.8, margin: 0, whiteSpace: "pre-wrap", fontStyle: "italic" }}>{result.review}</p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button onClick={() => { setStep(STEPS.POINTS); setResult(null); setError(""); }} style={ghostBtn()}>↺ Regenerate</button>
              <button onClick={() => { setStep(STEPS.PICK); setResult(null); setPts(["", "", ""]); setStars(0); setError(""); }} style={ghostBtn()}>← Pick Another</button>
              <button onClick={reset} style={{ ...primaryBtn(false), flex: 1, padding: "11px" }}>+ New Screenshot</button>
            </div>
            <div style={{ borderTop: "1px solid #111", paddingTop: "14px", color: "#222", fontSize: "0.58rem", letterSpacing: "0.1em" }}>
              COPY TITLE + BODY SEPARATELY → PASTE INTO AMAZON
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
