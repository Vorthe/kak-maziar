import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Podcasts() {
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/podcasts')
      .then((res) => setPodcasts(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load podcasts.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <header className="bg-[#F4EBD9] py-12 px-4 sm:py-16 sm:px-8 text-center border-b border-[#E0C8A8]">
        <h1 className="text-3xl sm:text-4xl font-[Cinzel] text-[#3E2723] leading-tight">
          Podcasts
        </h1>
        <p className="mt-3 text-[#6B5A4A] text-lg max-w-xl">
          Listen to our latest episodes and join the conversation.
        </p>
      </header>

      {/* Podcast Links Section */}
      <main className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <div className="card">
          <h2 className="text-2xl font-[Cinzel] text-[#3E2723] mb-4">
            Podcast Links
          </h2>

          {loading ? (
            <p className="text-[#6B5A4A]">Loading podcasts...</p>
          ) : error ? (
            <p className="text-[#b91c1c]">{error}</p>
          ) : podcasts.length === 0 ? (
            <p className="text-[#6B5A4A]">No podcasts available yet.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {podcasts.map((podcast) => (
                <div
                  key={podcast.id}
                  className="block p-5 rounded-lg border border-[#E0C8A8] hover:border-[#D4AF37] hover:shadow-lg transition"
                >
                  <h3 className="text-[#3E2723] font-[Cinzel] text-lg mb-1">
                    {podcast.title}
                  </h3>
                  <p className="text-[#6B5A4A]">
                    {podcast.description || 'No description available.'}
                  </p>
                  <a
                    href={podcast.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-[#7B241C] underline hover:text-[#D4AF37]"
                  >
                    {podcast.url}
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Telegram Link Section */}
      <div className="mt-10 bg-[#F4EBD9] py-10 px-4 text-center">
        <h2 className="text-2xl font-[Cinzel] text-[#3E2723] mb-2">
          Join our Community
        </h2>
        <a
          href="https://t.me/kakmaziar"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-6 py-3 bg-[#7B241C] text-[#F4EBD9] font-[Cinzel] rounded-md font-semibold transition hover:bg-[#D4AF37] hover:text-[#3E2723]"
        >
          Join our Telegram
        </a>
      </div>
    </div>
  );
}