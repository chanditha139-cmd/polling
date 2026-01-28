import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [poll, setPoll] = useState(null);
  const [url, setUrl] = useState("");
  const [shortId, setShortId] = useState("");
  const [analytics, setAnalytics] = useState(null);

  const BACKEND_URL = "http://localhost:5000";

  const fetchResults = async () => {
    const res = await fetch(`${BACKEND_URL}/results`);
    setPoll(await res.json());
  };

  const vote = async (option) => {
    await fetch(`${BACKEND_URL}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ option }),
    });
  };

  const shortenUrl = async () => {
    const res = await fetch(`${BACKEND_URL}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl: url }),
    });
    const data = await res.json();
    setShortId(data.shortUrl);
  };

  const fetchAnalytics = async () => {
    const res = await fetch(
      `${BACKEND_URL}/analytics/${shortId}`
    );
    setAnalytics(await res.json());
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 2000);
    return () => clearInterval(interval);
  }, []);

  if (!poll) return <p>Loading...</p>;

  return (
    <div className="app-container">
      <h2>{poll.question}</h2>

      <div className="vote-buttons">
        {Object.keys(poll.options).map((opt) => (
          <button key={opt} onClick={() => vote(opt)}>
            Vote {opt}
          </button>
        ))}
      </div>

      <div className="results">
        <h3>Live Results</h3>
        {Object.entries(poll.options).map(([k, v]) => (
          <div className="result-item" key={k}>
            {k}: {v}
          </div>
        ))}
      </div>

      <hr style={{ margin: "30px 0" }} />

      <h3>URL Shortener</h3>
      <input
        placeholder="Enter URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ padding: "8px", width: "80%" }}
      />
      <br />
      <button onClick={shortenUrl} style={{ marginTop: "10px" }}>
        Shorten URL
      </button>

      {shortId && (
        <>
          <p>
            Short URL:{" "}
            <a href={`${BACKEND_URL}/${shortId}`}>
              {shortId}
            </a>
          </p>
          <button onClick={fetchAnalytics}>
            View Analytics
          </button>
        </>
      )}

      {analytics && (
        <div className="result-item">
          Clicks: {analytics.totalClicks}
          <br />
          Last Accessed:{" "}
          {analytics.lastAccessedAt || "Never"}
        </div>
      )}
    </div>
  );
}

export default App;
