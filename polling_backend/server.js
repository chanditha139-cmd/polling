const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let poll = {
  question: "Which programming language do you prefer?",
  options: {
    JavaScript: 0,
    Python: 0,
    Java: 0,
  },
};

app.post("/vote", (req, res) => {
  const { option } = req.body;
  if (!poll.options.hasOwnProperty(option)) {
    return res.status(400).json({ error: "Invalid option" });
  }
  poll.options[option]++;
  res.json({ message: "Vote recorded" });
});

app.get("/results", (req, res) => {
  res.json(poll);
});

const urlStore = {}; // in-memory store
const EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24 hours

const generateShortId = () => {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
};

/* Create short URL */
app.post("/shorten", (req, res) => {
  const { originalUrl } = req.body;
  if (!originalUrl) {
    return res.status(400).json({ error: "URL required" });
  }

  let shortId;
  do {
    shortId = generateShortId();
  } while (urlStore[shortId]); // collision handling

  urlStore[shortId] = {
    originalUrl,
    createdAt: Date.now(),
    totalClicks: 0,
    lastAccessedAt: null,
    expired: false,
  };

  res.json({ shortUrl: shortId });
});

/* Redirect short URL */
app.get("/:shortId", (req, res) => {
  const { shortId } = req.params;
  const record = urlStore[shortId];

  if (!record) {
    return res.status(404).json({ error: "Not found" });
  }

  const isExpired =
    Date.now() - record.createdAt > EXPIRY_TIME;

  if (isExpired) {
    record.expired = true;
    return res.status(410).json({ error: "Link expired" });
  }

  record.totalClicks++;
  record.lastAccessedAt = new Date().toISOString();
  res.redirect(record.originalUrl);
});

/* Analytics API */
app.get("/analytics/:shortId", (req, res) => {
  const record = urlStore[req.params.shortId];
  if (!record) {
    return res.status(404).json({ error: "Not found" });
  }

  res.json({
    totalClicks: record.totalClicks,
    lastAccessedAt: record.lastAccessedAt,
    expired: record.expired,
  });
});

const PORT = 5000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
