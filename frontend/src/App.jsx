import { useState } from "react";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function formatSummary(text) {
  if (!text) return "";

  return text
    .replace(/^Here are the tasks completed:\s*/i, "")
    .replace(/\*\*/g, "")
    .trim();
}

export default function App() {
  const [text, setText] = useState(
    "The branch router experienced repeated authentication failures after a configuration update. Remote staff reported intermittent VPN access, and logs show multiple rejected login attempts over the last 15 minutes."
  );

  const [rootData, setRootData] = useState(null);
  const [healthData, setHealthData] = useState(null);
  const [metricsData, setMetricsData] = useState(null);
  const [analyzeData, setAnalyzeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchRoot() {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/`);
      if (!response.ok) throw new Error("Failed to load root endpoint.");
      const data = await response.json();
      setRootData(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function fetchHealth() {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/health`);
      if (!response.ok) throw new Error("Failed to load health endpoint.");
      const data = await response.json();
      setHealthData(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function fetchMetrics() {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/metrics`);
      if (!response.ok) throw new Error("Failed to load metrics endpoint.");
      const data = await response.json();
      setMetricsData(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function analyzeText(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.detail || "Analyze request failed.");
      }

      const data = await response.json();
      setAnalyzeData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <h1>Week 13 AI Ops API Tester</h1>
        <p className="subtitle">Backend URL: {API_BASE}</p>

        <div className="buttonRow">
          <button onClick={fetchRoot}>Test /</button>
          <button onClick={fetchHealth}>Test /health</button>
          <button onClick={fetchMetrics}>Test /metrics</button>
        </div>

        <form onSubmit={analyzeText} className="card">
          <h2>Test /analyze</h2>
          <label htmlFor="opsText">Operational text</label>
          <textarea
            id="opsText"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows="8"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Analyzing..." : "Send to /analyze"}
          </button>
        </form>

        {error && (
          <div className="card error">
            <h2>Error</h2>
            <pre>{error}</pre>
          </div>
        )}

        {rootData && (
          <div className="card">
            <h2>Response from /</h2>
            <p>{rootData.message}</p>
          </div>
        )}

        {healthData && (
          <div className="card">
            <h2>Response from /health</h2>
            <p><strong>Status:</strong> {healthData.status}</p>
            <p><strong>Database:</strong> {healthData.database}</p>
            <p><strong>Timestamp:</strong> {healthData.timestamp}</p>
          </div>
        )}

        {metricsData && (
          <div className="card">
            <h2>Response from /metrics</h2>
            <p><strong>Total AI requests:</strong> {metricsData.total_ai_requests}</p>
            <p><strong>Total metric records:</strong> {metricsData.total_metric_records}</p>
            <p><strong>Latest latency:</strong> {metricsData.latest_latency_ms ?? "N/A"} ms</p>
          </div>
        )}

        {analyzeData && (
          <div className="card">
            <h2>Response from /analyze</h2>
            <p><strong>Request ID:</strong> {analyzeData.id}</p>
            <p><strong>Latency:</strong> {analyzeData.latency_ms} ms</p>
            <p><strong>Created at:</strong> {analyzeData.created_at}</p>

            <h3>Analysis</h3>
            <div className="analysisBox">
              <pre>{formatSummary(analyzeData.summary)}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
