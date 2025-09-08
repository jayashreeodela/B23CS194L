import React, { useState, useEffect } from "react";
import {BrowserRouter,Routes,Route,useParams,} from "react-router-dom";
import { nanoid } from "nanoid";

const STORAGE_KEY = "sLinks";

function MainPage() {
  const [url, setUrl] = useState("");
  const [sLinks, setSLinks] = useState(() => {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  });

  const handleShortenLinks = () => {
    if (!url.trim()) {
      alert("enter valid URL");
      console.error("Enter valid URL");
      return;
    }

    const id = nanoid(6);
    const createdAt = Date.now();
    const expiresAt = createdAt + 30 * 60 * 1000; // 30 min expiry time

    const newLink = {
      id,
      originalUrl: url,
      createdAt,
      expiresAt,
      clicks: 0,
      clickDetails: [],
    };

    const updated = [...sLinks, newLink];
    setSLinks(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setUrl("");
  };

  return (
    <div className="p-5">
      <h1 className="text-xl font-bold">URL Shortener</h1>

      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Please enter  the URL...."
        className="border p-2 m-2"
      />
      <button
        onClick={handleShortenLinks}
        className="bg-blue-500 text-white p-2 rounded"
      >
        Shorten Link
      </button>

      <h2 className="mt-5 text-lg font-semibold">Your Links</h2>
      <ul>
        {sLinks.map((link) => (
          <li key={link.id} className="mt-2">
            <a
              href={`/${link.id}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600"
            >
              http://localhost:3000/{link.id}
            </a>{" "}
            → {link.originalUrl}
            <div>
              Clicks: {link.clicks}, Expires at:{" "}
              {new Date(link.expiresAt).toLocaleTimeString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Redirect() {
  const { id } = useParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const link = stored.find((l) => l.id === id);

    if (!link) {
      setError("Link is not found");
      return;
    }

    if (Date.now() > link.expiresAt) {
      setError("Link is expired");
      return;
    }

    // Update click data
    link.clicks += 1;
    link.clickDetails.push({
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
    });

    const updated = stored.map((l) => (l.id === id ? link : l));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    // For Redirection 
    window.location.href = link.originalUrl;
  }, [id]);

  return error ? (
    <div className="p-5 text-red-600 font-bold">{error}</div>
  ) : (
    <div className="p-5">Redirecting...</div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/:id" element={<Redirect />} />
      </Routes>
    </BrowserRouter>
  );

        // return <h1>Hello React is working 🚀</h1>;
}


