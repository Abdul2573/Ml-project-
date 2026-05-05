import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Google Fonts ─────────────────────────────────────────────────────────── */
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Lora:ital,wght@0,400;0,500;1,400&family=DM+Mono:wght@400;500&display=swap";
document.head.appendChild(fontLink);

/* ── Palette ──────────────────────────────────────────────────────────────────
   cream      #F5F0E8   page bg
   sand       #EDE6D6   card bg
   border     #D6CDB8   dividers
   ink        #2C2416   primary text
   muted      #7A6E5C   secondary text
   hint       #9E9283   placeholder / labels
   terracotta #C4562A   primary accent
   forest     #2D5A3D   success
   amber      #B8860B   warning / ATS
   error      #B33A2A
─────────────────────────────────────────────────────────────────────────── */

async function analyzeResume(file, jobDesc) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("job_desc", jobDesc);
  const res = await fetch("http://127.0.0.1:8000/analyze", { method: "POST", body: formData });
  if (!res.ok) throw new Error(`Server responded with ${res.status}`);
  return res.json();
}

const MAX_JD = 3000;

export default function App() {
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [activeNav, setActiveNav] = useState("Analyze");
  const fileInputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    const ok = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!ok.includes(f.type)) { setError("Only PDF or DOCX files are accepted."); return; }
    setError(null); setFile(f);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleSubmit = async () => {
    if (!file || !jobDesc.trim()) { setError("Please upload a résumé and add a job description."); return; }
    setError(null); setResult(null); setLoading(true);
    try { setResult(await analyzeResume(file, jobDesc)); }
    catch (e) { setError(e.message || "Could not connect to the analysis server."); }
    finally { setLoading(false); }
  };

  const handleReset = () => { setFile(null); setJobDesc(""); setResult(null); setError(null); };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8", fontFamily: "'Lora', Georgia, serif", color: "#2C2416" }}>

      {/* ── SIDEBAR ─────────────────────────────────────────────────────────── */}
      <aside style={{ width: 228, flexShrink: 0, background: "#2C2416", display: "flex", flexDirection: "column", padding: "0 0 28px" }}>
        <div style={{ padding: "32px 26px 24px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: "#C4562A", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                <rect x="2" y="2" width="5" height="5" rx="1" fill="white" opacity="0.9" />
                <rect x="2" y="10" width="5" height="5" rx="1" fill="white" opacity="0.55" />
                <rect x="10" y="2" width="5" height="13" rx="1" fill="white" opacity="0.38" />
              </svg>
            </div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 600, color: "#F5F0E8", letterSpacing: "-0.2px" }}>
              Résumé AI
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 11.5, color: "rgba(245,240,232,0.35)", fontStyle: "italic" }}>Your career, sharpened.</p>
        </div>

        <nav style={{ flex: 1, padding: "20px 14px" }}>
          {["Dashboard", "Analyze", "History", "Settings"].map((item) => (
            <button key={item} onClick={() => setActiveNav(item)} style={{
              width: "100%", textAlign: "left", padding: "9px 13px",
              borderRadius: 7, border: "none", cursor: "pointer",
              fontSize: 13.5, fontFamily: "'Lora', serif",
              fontWeight: activeNav === item ? 500 : 400,
              color: activeNav === item ? "#F5F0E8" : "rgba(245,240,232,0.4)",
              background: activeNav === item ? "rgba(196,86,42,0.2)" : "transparent",
              borderLeft: activeNav === item ? "3px solid #C4562A" : "3px solid transparent",
              marginBottom: 2, transition: "all 0.16s",
            }}>{item}</button>
          ))}
        </nav>

        <div style={{ padding: "0 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, background: "rgba(255,255,255,0.05)" }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#C4562A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, color: "white" }}>JD</div>
            <div>
              <p style={{ margin: 0, fontSize: 12.5, color: "#F5F0E8" }}>John Doe</p>
              <p style={{ margin: 0, fontSize: 10.5, color: "rgba(245,240,232,0.35)", fontStyle: "italic" }}>Free plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN ────────────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, padding: "44px 52px", overflowY: "auto" }}>

        {/* Page header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
          <p style={{ margin: "0 0 4px", fontSize: 11, letterSpacing: "2px", textTransform: "uppercase", color: "#C4562A", fontFamily: "'DM Mono', monospace" }}>
            Career Tools
          </p>
          <h1 style={{ margin: "0 0 8px", fontFamily: "'Playfair Display', serif", fontSize: 30, fontWeight: 700, color: "#2C2416", letterSpacing: "-0.5px", lineHeight: 1.2 }}>
            Resume Analysis
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "#7A6E5C", maxWidth: 480, lineHeight: 1.75 }}>
            Upload your résumé and paste a job description — we'll score the match and show you exactly what's missing.
          </p>
        </motion.div>

        <div style={{ height: 1, background: "#D6CDB8", marginBottom: 28 }} />

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{
              display: "flex", alignItems: "flex-start", gap: 10,
              background: "#FAE5E0", border: "1px solid #D6A090",
              borderLeft: "3px solid #C4562A", borderRadius: 8,
              padding: "12px 16px", marginBottom: 22,
              fontSize: 13.5, color: "#8B2A14", lineHeight: 1.65,
            }}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
                <circle cx="7.5" cy="7.5" r="6.5" stroke="#C4562A" strokeWidth="1.2" />
                <path d="M7.5 4.5v3.5M7.5 10v.5" stroke="#C4562A" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <span style={{ flex: 1 }}>{error}</span>
              <button onClick={() => setError(null)} style={{ background: "none", border: "none", color: "#C4562A", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, maxWidth: 880, marginBottom: 22 }}>
          {/* Upload */}
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }}
            style={{ background: "#EDE6D6", border: "1px solid #D6CDB8", borderRadius: 12, padding: "22px 22px" }}>
            <SectionLabel>Your Résumé</SectionLabel>
            <div
              onClick={() => !file && fileInputRef.current?.click()}
              onDrop={onDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              style={{
                border: `2px dashed ${dragging ? "#C4562A" : file ? "#2D5A3D" : "#C2B89E"}`,
                borderRadius: 10, padding: file ? "14px 16px" : "28px 14px",
                display: "flex", flexDirection: "column", alignItems: "center",
                background: dragging ? "#F0DDD4" : file ? "#D4E8DB" : "#F5F0E8",
                cursor: file ? "default" : "pointer", transition: "all 0.2s",
              }}
            >
              {file ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: "#2D5A3D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M9 1H4a1 1 0 00-1 1v12a1 1 0 001 1h8a1 1 0 001-1V6L9 1z" stroke="white" strokeWidth="1.3" strokeLinejoin="round" />
                      <path d="M9 1v5h5" stroke="white" strokeWidth="1.3" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 13, color: "#1A3D29", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 11, color: "#4A7C5C" }}>{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null); }} style={{ background: "none", border: "none", color: "#4A7C5C", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
                </div>
              ) : (
                <>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#EDE6D6", border: "1px solid #C2B89E", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M9 2v10M6 5l3-3 3 3" stroke="#7A6E5C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M2 13v1.5A1.5 1.5 0 003.5 16h11A1.5 1.5 0 0016 14.5V13" stroke="#7A6E5C" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p style={{ margin: "0 0 3px", fontSize: 13.5, color: "#2C2416", fontWeight: 500 }}>Drop your résumé here</p>
                  <p style={{ margin: 0, fontSize: 11.5, color: "#9E9283", fontStyle: "italic" }}>PDF or DOCX · or click to browse</p>
                </>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept=".pdf,.docx" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
          </motion.div>

          {/* Job description */}
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
            style={{ background: "#EDE6D6", border: "1px solid #D6CDB8", borderRadius: 12, padding: "22px 22px", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <SectionLabel style={{ margin: 0 }}>Job Description</SectionLabel>
              <span style={{ fontSize: 10.5, color: jobDesc.length > MAX_JD * 0.9 ? "#C4562A" : "#9E9283", fontFamily: "'DM Mono', monospace" }}>
                {jobDesc.length} / {MAX_JD}
              </span>
            </div>
            <textarea
              maxLength={MAX_JD} rows={7}
              placeholder="Paste the full job description…"
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              style={{
                flex: 1, width: "100%", boxSizing: "border-box",
                padding: "12px 14px", background: "#F5F0E8",
                border: "1px solid #C2B89E", borderRadius: 8,
                color: "#2C2416", fontSize: 13.5, lineHeight: 1.75,
                fontFamily: "'Lora', serif", resize: "none", outline: "none",
                transition: "border-color 0.15s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#C4562A"}
              onBlur={(e) => e.target.style.borderColor = "#C2B89E"}
            />
          </motion.div>
        </div>

        {/* CTA */}
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 42 }}>
          <motion.button
            whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.97 }}
            onClick={handleSubmit} disabled={loading}
            style={{
              padding: "12px 28px", borderRadius: 8, border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 14, fontWeight: 500, fontFamily: "'Lora', serif",
              background: loading ? "#C2B89E" : "#C4562A",
              color: "white", letterSpacing: "0.1px",
              display: "flex", alignItems: "center", gap: 9,
              boxShadow: loading ? "none" : "0 3px 14px rgba(196,86,42,0.3)",
              transition: "background 0.15s, box-shadow 0.15s",
            }}
          >
            {loading && <Spinner />}
            {loading ? "Analyzing your résumé…" : "Analyze Résumé →"}
          </motion.button>

          {(file || jobDesc || result) && (
            <button onClick={handleReset}
              style={{
                padding: "11px 18px", borderRadius: 8,
                border: "1px solid #C2B89E", background: "transparent",
                color: "#7A6E5C", cursor: "pointer", fontSize: 13, fontFamily: "'Lora', serif",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#EDE6D6"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >Start over</button>
          )}
        </div>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SectionDivider title="Analysis Results" />

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 18 }}>
                <ScoreCard label="Similarity Score" value={result.similarity_score ?? 0} accent="#C4562A" lightBg="#F0DDD4" />
                <ScoreCard label="Skill Match" value={result.skill_match_percentage ?? 0} accent="#2D5A3D" lightBg="#D4E8DB" />
                <ScoreCard label="ATS Score" value={result.final_ats_score ?? 0} accent="#B8860B" lightBg="#F5EDD0" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
                <SkillBox title="Matched Skills" items={result.matched_skills ?? []} variant="good" />
                <SkillBox title="Missing Skills" items={result.missing_skills ?? []} variant="miss" />
              </div>

              {Array.isArray(result.suggestions) && result.suggestions.length > 0 && (
                <SuggestionsPanel items={result.suggestions} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::placeholder { color: #B0A898; font-style: italic; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #F5F0E8; }
        ::-webkit-scrollbar-thumb { background: #C2B89E; border-radius: 3px; }
        button { font-family: inherit; }
      `}</style>
    </div>
  );
}

/* ── HELPERS ────────────────────────────────────────────────────────────────── */

function SectionLabel({ children }) {
  return (
    <p style={{ margin: "0 0 10px", fontSize: 10.5, letterSpacing: "1.6px", textTransform: "uppercase", color: "#9E9283", fontFamily: "'DM Mono', monospace", fontWeight: 500 }}>
      {children}
    </p>
  );
}

function SectionDivider({ title }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
      <p style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: "#2C2416", whiteSpace: "nowrap" }}>{title}</p>
      <div style={{ flex: 1, height: 1, background: "#D6CDB8" }} />
    </div>
  );
}

function Spinner() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ animation: "spin 0.9s linear infinite", flexShrink: 0 }}>
      <circle cx="7" cy="7" r="5.5" stroke="rgba(255,255,255,0.3)" strokeWidth="1.6" />
      <path d="M7 1.5A5.5 5.5 0 0112.5 7" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ScoreCard({ label, value, accent, lightBg }) {
  const safe = Math.min(100, Math.max(0, value));
  const r = 30; const circ = 2 * Math.PI * r;
  const offset = circ * (1 - safe / 100);
  const status = safe >= 75 ? "Strong" : safe >= 50 ? "Moderate" : "Needs work";

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: "#EDE6D6", border: "1px solid #D6CDB8", borderRadius: 12, padding: "18px 18px", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ position: "relative", width: 68, height: 68, flexShrink: 0 }}>
        <svg width="68" height="68" viewBox="0 0 68 68" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="34" cy="34" r={r} fill="none" stroke="#D6CDB8" strokeWidth="5" />
          <motion.circle cx="34" cy="34" r={r} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round"
            strokeDasharray={circ} initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, color: "#2C2416" }}>
          {safe}%
        </div>
      </div>
      <div>
        <p style={{ margin: "0 0 6px", fontSize: 10.5, letterSpacing: "1.2px", textTransform: "uppercase", color: "#9E9283", fontFamily: "'DM Mono', monospace" }}>{label}</p>
        <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 20, background: lightBg, fontSize: 11.5, color: accent, fontWeight: 500, fontFamily: "'DM Mono', monospace" }}>
          {status}
        </span>
      </div>
    </motion.div>
  );
}

function SkillBox({ title, items, variant }) {
  const [copied, setCopied] = useState(null);
  const isGood = variant === "good";

  const copy = (s) => {
    navigator.clipboard?.writeText(s).catch(() => { });
    setCopied(s); setTimeout(() => setCopied(null), 1400);
  };

  return (
    <div style={{ background: "#EDE6D6", border: "1px solid #D6CDB8", borderRadius: 12, padding: "18px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <SectionLabel>{title}</SectionLabel>
        {!isGood && items.length > 0 && <span style={{ fontSize: 10.5, color: "#9E9283", fontStyle: "italic" }}>click to copy</span>}
      </div>
      {items.length === 0
        ? <p style={{ margin: 0, fontSize: 13, color: "#B0A898", fontStyle: "italic" }}>None detected.</p>
        : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {items.map((s, i) => (
              <motion.span key={i}
                initial={{ opacity: 0, scale: 0.82 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
                onClick={() => !isGood && copy(s)}
                style={{
                  fontSize: 12, padding: "5px 12px", borderRadius: 20,
                  fontFamily: "'DM Mono', monospace",
                  cursor: isGood ? "default" : "pointer",
                  transition: "opacity 0.15s",
                  ...(isGood
                    ? { background: "#D4E8DB", color: "#1A3D29", border: "1px solid #A8CCB4" }
                    : { background: "#F0DDD4", color: "#8B2A14", border: "1px solid #D6A090" }
                  ),
                }}
              >
                {copied === s ? "✓ copied" : s}
              </motion.span>
            ))}
          </div>
        )
      }
    </div>
  );
}

function SuggestionsPanel({ items }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
      style={{ background: "#EDE6D6", border: "1px solid #D6CDB8", borderRadius: 12, padding: "20px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div style={{ width: 24, height: 24, borderRadius: 6, background: "#F5EDD0", border: "1px solid #D4B86A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1v1M6 10v1M1 6h1M10 6h1M2.5 2.5l.7.7M8.8 8.8l.7.7M2.5 9.5l.7-.7M8.8 3.2l.7-.7" stroke="#B8860B" strokeWidth="1.1" strokeLinecap="round" />
            <circle cx="6" cy="6" r="2" stroke="#B8860B" strokeWidth="1.1" />
          </svg>
        </div>
        <p style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 600, color: "#2C2416" }}>Suggested Improvements</p>
      </div>
      {items.map((s, i) => (
        <div key={i} style={{
          display: "flex", gap: 12, alignItems: "flex-start",
          padding: "11px 0",
          borderBottom: i < items.length - 1 ? "1px solid #D6CDB8" : "none",
        }}>
          <span style={{
            width: 20, height: 20, borderRadius: "50%",
            background: "#F5EDD0", border: "1px solid #D4B86A",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, marginTop: 2,
            fontSize: 9.5, fontFamily: "'DM Mono', monospace", color: "#B8860B", fontWeight: 500,
          }}>{i + 1}</span>
          <p style={{ margin: 0, fontSize: 13.5, color: "#3D3020", lineHeight: 1.75 }}>{s}</p>
        </div>
      ))}
    </motion.div>
  );
}