import { useState, useEffect } from "react";

// Simple Linear Regression implementation
function linearRegression(data) {
  const n = data.length;
  const sumX = data.reduce((s, d) => s + d.x, 0);
  const sumY = data.reduce((s, d) => s + d.y, 0);
  const sumXY = data.reduce((s, d) => s + d.x * d.y, 0);
  const sumXX = data.reduce((s, d) => s + d.x * d.x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function predict(model, x) {
  return model.slope * x + model.intercept;
}

function rSquared(data, model) {
  const meanY = data.reduce((s, d) => s + d.y, 0) / data.length;
  const ssTot = data.reduce((s, d) => s + Math.pow(d.y - meanY, 2), 0);
  const ssRes = data.reduce((s, d) => s + Math.pow(d.y - predict(model, d.x), 2), 0);
  return 1 - ssRes / ssTot;
}

// Training dataset: [size in sqft (hundreds), price in $1000s]
const RAW_DATA = [
  { sqft: 850, price: 185 }, { sqft: 900, price: 197 }, { sqft: 1050, price: 218 },
  { sqft: 1200, price: 242 }, { sqft: 1350, price: 265 }, { sqft: 1500, price: 290 },
  { sqft: 1650, price: 310 }, { sqft: 1800, price: 335 }, { sqft: 2000, price: 370 },
  { sqft: 2200, price: 398 }, { sqft: 2500, price: 445 }, { sqft: 2800, price: 490 },
  { sqft: 3000, price: 525 }, { sqft: 3200, price: 558 }, { sqft: 3500, price: 605 },
];

const STEPS = [
  { id: 1, title: "Collect Data", icon: "📦", desc: "Gather house size & price data from real estate records.", color: "#f59e0b" },
  { id: 2, title: "Explore Data (EDA)", icon: "🔍", desc: "Plot data, check for patterns, outliers, and correlations.", color: "#8b5cf6" },
  { id: 3, title: "Preprocess", icon: "🧹", desc: "Normalize features, handle missing values.", color: "#06b6d4" },
  { id: 4, title: "Train Model", icon: "🤖", desc: "Fit Linear Regression using Least Squares method.", color: "#10b981" },
  { id: 5, title: "Evaluate", icon: "📊", desc: "Measure R² score, MAE, and RMSE to assess accuracy.", color: "#ef4444" },
  { id: 6, title: "Predict", icon: "🎯", desc: "Input new house size → get price prediction.", color: "#f97316" },
];

export default function App() {
  const [sqft, setSqft] = useState(1800);
  const [activeStep, setActiveStep] = useState(null);
  const [animIn, setAnimIn] = useState(false);

  const data = RAW_DATA.map(d => ({ x: d.sqft, y: d.price }));
  const model = linearRegression(data);
  const r2 = rSquared(data, model);
  const prediction = predict(model, sqft);

  const mae = data.reduce((s, d) => s + Math.abs(d.y - predict(model, d.x)), 0) / data.length;
  const rmse = Math.sqrt(data.reduce((s, d) => s + Math.pow(d.y - predict(model, d.x), 2), 0) / data.length);

  useEffect(() => { setTimeout(() => setAnimIn(true), 100); }, []);

  // Chart dimensions
  const W = 480, H = 260, PAD = 40;
  const minX = 800, maxX = 3600, minY = 150, maxY = 650;
  const toSvgX = x => PAD + ((x - minX) / (maxX - minX)) * (W - PAD * 2);
  const toSvgY = y => H - PAD - ((y - minY) / (maxY - minY)) * (H - PAD * 2);

  const lineX1 = minX, lineY1 = predict(model, minX);
  const lineX2 = maxX, lineY2 = predict(model, maxX);
  const predY = toSvgY(Math.min(Math.max(prediction, minY), maxY));
  const predX = toSvgX(Math.min(Math.max(sqft, minX), maxX));

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      fontFamily: "'Georgia', serif",
      color: "#e2e8f0",
      padding: "2rem 1rem",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500&display=swap');
        .card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; backdrop-filter: blur(10px); }
        .step-card { cursor: pointer; transition: all 0.25s; border-radius: 12px; padding: 14px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); }
        .step-card:hover { transform: translateY(-3px); background: rgba(255,255,255,0.08); }
        .step-card.active { border-color: rgba(99,179,237,0.6); background: rgba(99,179,237,0.1); }
        .slider { -webkit-appearance: none; width: 100%; height: 6px; border-radius: 3px; background: rgba(255,255,255,0.15); outline: none; }
        .slider::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #ef4444); cursor: pointer; box-shadow: 0 0 12px rgba(245,158,11,0.5); }
        .metric { background: rgba(255,255,255,0.06); border-radius: 10px; padding: 12px 16px; border: 1px solid rgba(255,255,255,0.08); }
        .fade-in { opacity: 0; transform: translateY(20px); animation: fadeUp 0.6s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: none; } }
        .glow { box-shadow: 0 0 30px rgba(99,179,237,0.2); }
      `}</style>

      <div style={{ maxWidth: 820, margin: "0 auto" }}>

        {/* Header */}
        <div className="fade-in" style={{ textAlign: "center", marginBottom: "2.5rem", animationDelay: "0s" }}>
          <div style={{ fontSize: "0.75rem", letterSpacing: "0.3em", color: "#94a3b8", textTransform: "uppercase", marginBottom: "0.5rem" }}>
            Beginner ML Project · Linear Regression
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 900, margin: 0, background: "linear-gradient(90deg, #fbbf24, #f87171, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            🏠 House Price Predictor
          </h1>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem", fontFamily: "'DM Sans', sans-serif", fontSize: "1rem" }}>
            Train a real ML model in your browser — step by step
          </p>
        </div>

        {/* ML Pipeline Steps */}
        <div className="fade-in card glow" style={{ padding: "1.5rem", marginBottom: "1.5rem", animationDelay: "0.1s" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", margin: "0 0 1rem", color: "#fbbf24" }}>📋 ML Pipeline — Click each step</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "0.75rem" }}>
            {STEPS.map(step => (
              <div key={step.id} className={`step-card ${activeStep === step.id ? "active" : ""}`}
                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}>
                <div style={{ fontSize: "1.5rem", marginBottom: "4px" }}>{step.icon}</div>
                <div style={{ fontSize: "0.7rem", fontWeight: 600, color: step.color, textTransform: "uppercase", letterSpacing: "0.05em" }}>Step {step.id}</div>
                <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif" }}>{step.title}</div>
              </div>
            ))}
          </div>
          {activeStep && (
            <div style={{ marginTop: "1rem", padding: "12px 16px", background: "rgba(99,179,237,0.1)", borderRadius: "10px", borderLeft: `3px solid ${STEPS[activeStep-1].color}`, fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", color: "#cbd5e1" }}>
              <strong style={{ color: STEPS[activeStep-1].color }}>{STEPS[activeStep-1].icon} {STEPS[activeStep-1].title}:</strong> {STEPS[activeStep-1].desc}
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="fade-in card" style={{ padding: "1.5rem", marginBottom: "1.5rem", animationDelay: "0.2s" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", margin: "0 0 1rem", color: "#a78bfa" }}>📈 Training Data + Regression Line</h2>
          <div style={{ overflowX: "auto" }}>
            <svg width={W} height={H} style={{ display: "block", maxWidth: "100%" }}>
              {/* Grid lines */}
              {[200,300,400,500,600].map(y => (
                <line key={y} x1={PAD} y1={toSvgY(y)} x2={W-PAD} y2={toSvgY(y)} stroke="rgba(255,255,255,0.06)" strokeWidth="1"/>
              ))}
              {[1000,1500,2000,2500,3000,3500].map(x => (
                <line key={x} x1={toSvgX(x)} y1={PAD} x2={toSvgX(x)} y2={H-PAD} stroke="rgba(255,255,255,0.06)" strokeWidth="1"/>
              ))}
              {/* Axes */}
              <line x1={PAD} y1={H-PAD} x2={W-PAD} y2={H-PAD} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
              <line x1={PAD} y1={PAD} x2={PAD} y2={H-PAD} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
              {/* Labels */}
              <text x={W/2} y={H-5} textAnchor="middle" fill="#94a3b8" fontSize="11">House Size (sqft)</text>
              <text x={10} y={H/2} textAnchor="middle" fill="#94a3b8" fontSize="11" transform={`rotate(-90,10,${H/2})`}>Price ($1000s)</text>
              {/* Regression line */}
              <line x1={toSvgX(lineX1)} y1={toSvgY(lineY1)} x2={toSvgX(lineX2)} y2={toSvgY(lineY2)}
                stroke="url(#lineGrad)" strokeWidth="2.5" strokeDasharray="0"/>
              <defs>
                <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a78bfa"/>
                  <stop offset="100%" stopColor="#f87171"/>
                </linearGradient>
              </defs>
              {/* Data points */}
              {data.map((d, i) => (
                <circle key={i} cx={toSvgX(d.x)} cy={toSvgY(d.y)} r="5"
                  fill="#fbbf24" fillOpacity="0.85" stroke="#f59e0b" strokeWidth="1.5"/>
              ))}
              {/* Prediction point */}
              {sqft >= minX && sqft <= maxX && (
                <>
                  <line x1={predX} y1={H-PAD} x2={predX} y2={predY} stroke="#34d399" strokeWidth="1.5" strokeDasharray="4,3"/>
                  <circle cx={predX} cy={predY} r="9" fill="#34d399" fillOpacity="0.3" stroke="#34d399" strokeWidth="2.5"/>
                  <circle cx={predX} cy={predY} r="5" fill="#34d399"/>
                </>
              )}
            </svg>
          </div>
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", flexWrap: "wrap", fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem" }}>
            <span>🟡 Training data points</span>
            <span style={{ color: "#a78bfa" }}>— Regression line</span>
            <span style={{ color: "#34d399" }}>🟢 Your prediction</span>
          </div>
        </div>

        {/* Predictor */}
        <div className="fade-in card glow" style={{ padding: "1.5rem", marginBottom: "1.5rem", animationDelay: "0.3s", borderColor: "rgba(52,211,153,0.3)" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", margin: "0 0 0.5rem", color: "#34d399" }}>🎯 Make a Prediction</h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: "#94a3b8", margin: "0 0 1.2rem" }}>Drag the slider to set house size, the model predicts the price instantly.</p>

          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", marginBottom: "0.4rem" }}>
            <span>House Size</span>
            <span style={{ color: "#fbbf24", fontWeight: 600 }}>{sqft.toLocaleString()} sqft</span>
          </div>
          <input type="range" className="slider" min="800" max="3500" step="50"
            value={sqft} onChange={e => setSqft(Number(e.target.value))} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#64748b", fontFamily: "'DM Sans', sans-serif", marginTop: "4px" }}>
            <span>800 sqft</span><span>3,500 sqft</span>
          </div>

          <div style={{ marginTop: "1.5rem", textAlign: "center", background: "rgba(52,211,153,0.08)", borderRadius: "14px", padding: "1.5rem", border: "1px solid rgba(52,211,153,0.2)" }}>
            <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.1em" }}>Predicted Price</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "3rem", fontWeight: 900, color: "#34d399", lineHeight: 1.1, marginTop: "0.25rem" }}>
              ${Math.round(prediction)}K
            </div>
            <div style={{ fontSize: "0.8rem", color: "#64748b", fontFamily: "'DM Sans', sans-serif", marginTop: "0.25rem" }}>
              ≈ ${(Math.round(prediction) * 1000).toLocaleString()} USD
            </div>
            <div style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "#94a3b8", fontFamily: "'DM Sans', sans-serif" }}>
              Formula: Price = <span style={{ color: "#fbbf24" }}>{model.slope.toFixed(4)}</span> × sqft + <span style={{ color: "#a78bfa" }}>{model.intercept.toFixed(1)}</span>
            </div>
          </div>
        </div>

        {/* Model Metrics */}
        <div className="fade-in card" style={{ padding: "1.5rem", marginBottom: "1.5rem", animationDelay: "0.4s" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", margin: "0 0 1rem", color: "#f87171" }}>📊 Model Performance Metrics</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem" }}>
            {[
              { label: "R² Score", value: (r2 * 100).toFixed(1) + "%", note: "Variance explained", color: "#10b981", good: true },
              { label: "MAE", value: "$" + mae.toFixed(1) + "K", note: "Mean Abs Error", color: "#f59e0b", good: mae < 20 },
              { label: "RMSE", value: "$" + rmse.toFixed(1) + "K", note: "Root Mean Sq Error", color: "#f87171", good: rmse < 25 },
              { label: "Training Samples", value: data.length, note: "Data points used", color: "#a78bfa", good: true },
            ].map(m => (
              <div key={m.label} className="metric">
                <div style={{ fontSize: "0.7rem", color: "#64748b", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>{m.label}</div>
                <div style={{ fontSize: "1.6rem", fontFamily: "'Playfair Display', serif", fontWeight: 700, color: m.color }}>{m.value}</div>
                <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontFamily: "'DM Sans', sans-serif" }}>{m.note}</div>
                <div style={{ marginTop: "4px", fontSize: "0.7rem", color: m.good ? "#10b981" : "#f87171" }}>{m.good ? "✅ Good" : "⚠️ Needs work"}</div>
              </div>
            ))}
          </div>
        </div>

        {/* What You Learned */}
        <div className="fade-in card" style={{ padding: "1.5rem", animationDelay: "0.5s" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", margin: "0 0 1rem", color: "#fbbf24" }}>🎓 What You Learned</h2>
          <div style={{ display: "grid", gap: "0.6rem", fontFamily: "'DM Sans', sans-serif", fontSize: "0.88rem" }}>
            {[
              "✅ Linear Regression finds the best-fit line through data",
              "✅ slope tells how much price increases per sqft",
              "✅ R² score measures how well the model fits (closer to 100% = better)",
              "✅ MAE & RMSE measure average prediction error",
              "✅ More & better data → more accurate predictions",
              "✅ This is the foundation of all supervised ML!"
            ].map((item, i) => (
              <div key={i} style={{ padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: "8px", color: "#cbd5e1" }}>{item}</div>
            ))}
          </div>

          <div style={{ marginTop: "1.2rem", padding: "12px 16px", background: "rgba(167,139,250,0.1)", borderRadius: "10px", borderLeft: "3px solid #a78bfa", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: "#c4b5fd" }}>
            💡 <strong>Next Steps:</strong> Try adding more features (bedrooms, location) → Multiple Linear Regression! Then explore Decision Trees and Random Forests.
          </div>
        </div>

      </div>
    </div>
  );
}
