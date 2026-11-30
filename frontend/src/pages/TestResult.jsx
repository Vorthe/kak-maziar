import React from 'react';
import { useNavigate } from 'react-router-dom';

const LEVEL_DATA = {
  A1: { label: 'A1', color: '#3b82f6', emoji: '👶' },
  A2: { label: 'A2', color: '#60a5fa', emoji: '🧒' },
  B1: { label: 'B1', color: '#3b82f6', emoji: '🧑‍🎓' },
  B2: { label: 'B2', color: '#60a5fa', emoji: '🧑‍🏫' },
  C1: { label: 'C1', color: '#22c55e', emoji: '🎓' },
  C2: { label: 'C2', color: '#16a34a', emoji: '🏆' },
};

export default function TestResult({ result }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#F4EBD9] py-10 px-4 font-['Lora']">
      <div className="max-w-lg mx-auto text-center">
        {/* Passport Card */}
        <div className="bg-[#FDFBF7] border-4 border-[#D4AF37] rounded-xl p-10 max-w-lg mx-auto text-center shadow-2xl relative">
          {/* Title */}
          <h1 className="font-['Cinzel'] text-3xl text-[#7B241C] tracking-widest mb-2">
            ENGLISH PASSPORT
          </h1>
          {/* Subtitle */}
          <p className="text-[#6B5A4A] italic mb-8">by Kak Maziar</p>

          {/* Level */}
          <div className="text-7xl font-bold text-[#7B241C] my-6 drop-shadow-md">
            {result.level}
          </div>

          {/* Score */}
          <div className="text-xl text-[#3E2723]">
            Score: {result.score} / {result.total} ({result.percentage}% accuracy)
          </div>

          {/* Level Description */}
          <div className="mt-6 text-left text-[#3E2723] max-w-xs mx-auto">
            <strong className="text-[#7B241C]">{result.level}:</strong> {getLevelDescription(result.level)}
          </div>

          {/* Book Your Class Button */}
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-[#7B241C] text-[#F4EBD9] font-['Cinzel'] py-3 rounded-md hover:bg-[#D4AF37] hover:text-[#3E2723] transition-all w-full mt-8"
          >
            📅 Book Your Class
          </button>
        </div>

        <p className="text-[#6B5A4A] text-sm mt-6">
          Your English Passport level determines the classes available for booking.
        </p>
      </div>

      <style>{`@media (max-width: 600px) {
        h1 { font-size: 1.4rem; }
        .passport-card { padding: 1.5rem; }
        .level-badge { font-size: 1.2rem; padding: 0.4rem 1rem; }
      }`}</style>
    </div>
  );
}

function getLevelDescription(level) {
  const descriptions = {
    A1: 'Beginner. You can understand and use familiar everyday expressions.',
    A2: 'Elementary. You can communicate in simple and routine tasks.',
    B1: 'Intermediate. You can deal with most situations while traveling.',
    B2: 'Upper Intermediate. You can interact with native speakers fairly fluently.',
    C1: 'Advanced. You can express ideas clearly and spontaneously.',
    C2: 'Proficiency. You have complete command of the language.',
  };
  return descriptions[level] || '';
}
