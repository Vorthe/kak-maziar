import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function PlacementTest() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    // 1. Check if user already has an attempt
    api.get('/api/test/attempt')
      .then((res) => {
        if (res.data && res.data.id) {
          // User has taken the test before
          setResult(res.data);
          setLoading(false);
        } else {
          // New user: fetch questions
          fetchQuestions();
        }
      })
      .catch((err) => {
        // If the API returns 404 or fails, treat as new user and fetch questions
        fetchQuestions();
      });
  }, []);

  const fetchQuestions = () => {
    api.get('/api/test/questions')
      .then((res) => {
        const data = res.data.questions ? res.data.questions : res.data;
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Questions API Error:", err);
        setError('Failed to load questions. Please try again.');
        setLoading(false);
      });
  };

  const handleOptionSelect = (optionId) => {
    setSelectedOptions((prev) => ({ ...prev, [currentQuestion]: optionId }));
  };

  const handleNext = async () => {
    if (!selectedOptions[currentQuestion]) return alert('Please select an option.');

    if (currentQuestion === questions.length - 1) {
      setLoading(true);
      try {
        const answers = questions.map((q, index) => ({
          question_id: q.id,
          option_id: selectedOptions[index]
        }));
        const res = await api.post('/api/test/submit', { answers });
        setResult(res.data);
      } catch (err) {
        alert('Failed to submit test. You might have already taken it.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  if (loading) return <div className="text-center mt-20 text-xl font-['Cinzel'] text-[#3E2723]">Loading...</div>;
  
  if (error) return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-red-100 text-red-700 rounded-lg text-center font-['Lora']">
      <p className="font-bold mb-4">{error}</p>
      <button onClick={() => window.location.reload()} className="bg-[#7B241C] text-white px-4 py-2 rounded">Try Again</button>
    </div>
  );

  // If user has a result (either from previous attempt or just submitted)
  if (result) {
    return (
      <div className="max-w-lg mx-auto mt-16 p-10 border-4 border-[#D4AF37] bg-[#FDFBF7] rounded-xl shadow-2xl text-center font-['Lora']">
        <h1 className="text-3xl font-['Cinzel'] text-[#7B241C] tracking-widest mb-2">ENGLISH PASSPORT</h1>
        <p className="text-[#6B5A4A] italic mb-8">by Kak Maziar</p>
        
        <div className="text-7xl font-bold text-[#7B241C] my-6 drop-shadow-md">
          {result.level}
        </div>
        
        <p className="text-xl text-[#3E2723] mb-8">
          Score: {result.score} / {result.total || questions.length}
        </p>
        
        <button onClick={() => navigate('/dashboard')} className="w-full bg-[#7B241C] text-[#F4EBD9] py-3 rounded-md font-['Cinzel'] hover:bg-[#D4AF37] hover:text-[#3E2723] transition-all">
          Book Your Class
        </button>
      </div>
    );
  }

  if (questions.length === 0) return <div className="text-center mt-20 text-[#3E2723]">No questions found.</div>;

  const q = questions[currentQuestion];

  return (
    <div className="max-w-2xl mx-auto mt-10 p-8 bg-[#FDFBF7] border-2 border-[#E0C8A8] rounded-xl shadow-lg font-['Lora']">
      <div className="mb-6">
        <div className="h-2 w-full bg-[#E0C8A8] rounded-full">
          <div className="h-2 bg-[#7B241C] rounded-full transition-all" style={{ width: `${((currentQuestion) / questions.length) * 100}%` }}></div>
        </div>
        <p className="text-sm text-[#6B5A4A] mt-2">Question {currentQuestion + 1} of {questions.length}</p>
      </div>

      <h2 className="text-2xl mb-6 font-['Cinzel'] text-[#3E2723]">{q.text}</h2>
      
      <div className="space-y-3">
        {q.options.map(opt => (
          <button
            key={opt.id}
            onClick={() => handleOptionSelect(opt.id)}
            className={`w-full text-left p-4 rounded-md border transition-all mb-3 ${selectedOptions[currentQuestion] === opt.id ? 'bg-[#7B241C] text-[#F4EBD9] border-[#7B241C]' : 'bg-white hover:bg-[#F4EBD9] border-[#E0C8A8] text-[#3E2723]'}`}
          >
            {opt.text}
          </button>
        ))}
      </div>

      {selectedOptions[currentQuestion] && (
        <button onClick={handleNext} className="mt-6 w-full bg-[#7B241C] text-[#F4EBD9] py-3 rounded-md font-['Cinzel'] hover:bg-[#D4AF37] hover:text-[#3E2723] transition-all">
          {currentQuestion === questions.length - 1 ? 'Submit Test' : 'Next Question'}
        </button>
      )}
    </div>
  );
}