import React, { useState, useEffect, useCallback } from "react";

interface AnimeQuoteData {
  content: string;
  anime: { name: string };
  character: { name: string };
}

type Status = "loading" | "success" | "error" | "empty";

const API_URL = "https://animechan.io/api/v1/quotes/random";

export default function AnimeQuote() {
  const [quote, setQuote] = useState<AnimeQuoteData | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchQuote = useCallback(async () => {
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(API_URL);
      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }
      const json = await res.json();
      const data: AnimeQuoteData | undefined = json.data ?? json;
      if (!data || !data.content) {
        setQuote(null);
        setStatus("empty");
        return;
      }
      setQuote(data);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Anime Quote</h2>

      {status === "loading" && <p style={styles.info}>Loading...</p>}

      {status === "error" && (
        <div style={styles.errorBox}>
          <p style={styles.errorText}>Failed to fetch quote</p>
          <p style={styles.errorDetail}>{errorMsg}</p>
        </div>
      )}

      {status === "empty" && (
        <p style={styles.info}>No quote data available.</p>
      )}

      {status === "success" && quote && (
        <blockquote style={styles.quoteCard}>
          <p style={styles.quoteText}>"{quote.content}"</p>
          <footer style={styles.footer}>
            <span style={styles.character}>{quote.character.name}</span>
            <span style={styles.separator}> — </span>
            <cite style={styles.anime}>{quote.anime.name}</cite>
          </footer>
        </blockquote>
      )}

      <button
        onClick={fetchQuote}
        disabled={status === "loading"}
        style={{
          ...styles.button,
          ...(status === "loading" ? styles.buttonDisabled : {}),
        }}
      >
        {status === "loading" ? "Loading..." : "Next Quote"}
      </button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 520,
    margin: "60px auto",
    padding: 32,
    fontFamily: "'Segoe UI', sans-serif",
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    marginBottom: 24,
    color: "#333",
  },
  info: {
    fontSize: 16,
    color: "#888",
    minHeight: 120,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  errorBox: {
    background: "#fff0f0",
    border: "1px solid #ffcccc",
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    minHeight: 120,
  },
  errorText: {
    color: "#cc0000",
    fontWeight: 600,
    margin: 0,
  },
  errorDetail: {
    color: "#aa3333",
    fontSize: 13,
    marginTop: 8,
  },
  quoteCard: {
    background: "#f7f7ff",
    borderLeft: "4px solid #6c63ff",
    borderRadius: 8,
    padding: "24px 20px",
    margin: "0 0 24px 0",
    textAlign: "left",
    minHeight: 120,
  },
  quoteText: {
    fontSize: 18,
    lineHeight: 1.6,
    color: "#333",
    margin: 0,
    fontStyle: "italic",
  },
  footer: {
    marginTop: 16,
    fontSize: 14,
    color: "#666",
  },
  character: {
    fontWeight: 600,
    color: "#6c63ff",
  },
  separator: {
    color: "#aaa",
  },
  anime: {
    fontStyle: "normal",
    color: "#888",
  },
  button: {
    padding: "12px 28px",
    fontSize: 16,
    background: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  buttonDisabled: {
    background: "#bbb",
    cursor: "not-allowed",
  },
};
