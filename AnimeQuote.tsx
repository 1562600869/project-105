import { useState, useEffect, useCallback } from 'react';
import './AnimeQuote.css';

interface AnimeQuoteData {
  content: string;
  character: string;
  anime: string;
}

interface ApiResponse {
  content?: string;
  quote?: string;
  character?: { name?: string } | string;
  anime?: { name?: string } | string;
}

const API_URL = 'https://animechan.io/api/v1/quotes/random';

const FALLBACK_QUOTES: AnimeQuoteData[] = [
  {
    content: 'People die when they are killed.',
    character: 'Emiya Shirou',
    anime: 'Fate/stay night',
  },
  {
    content: 'It is not the strong or the smart that survive, but the ones who can bring about change.',
    character: 'Lelouch Lamperouge',
    anime: 'Code Geass',
  },
  {
    content: 'If you don\'t take risks, you can\'t create a future.',
    character: 'Monkey D. Luffy',
    anime: 'One Piece',
  },
  {
    content: 'The world isn\'t beautiful, therefore it is.',
    character: 'Kino',
    anime: 'Kino\'s Journey',
  },
  {
    content: 'To know sorrow is not terrifying. What is terrifying is knowing you can\'t go back to the time before you knew sorrow.',
    character: 'Jellal Fernandes',
    anime: 'Fairy Tail',
  },
];

function parseApiResponse(data: ApiResponse): AnimeQuoteData | null {
  try {
    const content = data.content || data.quote || '';
    const character =
      typeof data.character === 'object'
        ? data.character?.name || ''
        : data.character || '';
    const anime =
      typeof data.anime === 'object' ? data.anime?.name || '' : data.anime || '';

    if (!content && !character && !anime) {
      return null;
    }

    return { content, character, anime };
  } catch {
    return null;
  }
}

function getRandomFallback(): AnimeQuoteData {
  const index = Math.floor(Math.random() * FALLBACK_QUOTES.length);
  return FALLBACK_QUOTES[index];
}

function AnimeQuote() {
  const [quote, setQuote] = useState<AnimeQuoteData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  const fetchQuote = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUsingFallback(false);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(API_URL, { signal: controller.signal });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const parsed = parseApiResponse(data);

      if (parsed) {
        setQuote(parsed);
      } else {
        setQuote(getRandomFallback());
        setUsingFallback(true);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to fetch quote';
      setError(message);
      setQuote(getRandomFallback());
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="quote-state quote-loading">
          <div className="spinner" />
          <p>Loading quote...</p>
        </div>
      );
    }

    if (error && !quote) {
      return (
        <div className="quote-state quote-error">
          <span className="error-icon">!</span>
          <p className="error-message">{error}</p>
          <p className="error-hint">Unable to load quote. Please try again.</p>
        </div>
      );
    }

    if (!quote || (!quote.content && !quote.character && !quote.anime)) {
      return (
        <div className="quote-state quote-empty">
          <p>No quote data available.</p>
        </div>
      );
    }

    return (
      <div className="quote-card">
        {error && usingFallback && (
          <div className="fallback-notice">
            API unavailable — showing cached quote
          </div>
        )}
        {!error && usingFallback && (
          <div className="fallback-notice">
            Empty response — showing cached quote
          </div>
        )}
        <blockquote className="quote-content">
          &ldquo;{quote.content}&rdquo;
        </blockquote>
        <div className="quote-meta">
          {quote.character && (
            <span className="quote-character">{quote.character}</span>
          )}
          {quote.character && quote.anime && (
            <span className="quote-separator"> — </span>
          )}
          {quote.anime && (
            <span className="quote-anime">{quote.anime}</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="anime-quote">
      <h1 className="title">Anime Quote</h1>
      <div className="quote-container">{renderContent()}</div>
      <button
        className="next-button"
        onClick={fetchQuote}
        disabled={loading}
      >
        {loading ? 'Loading...' : 'Next Quote'}
      </button>
    </div>
  );
}

export default AnimeQuote;
