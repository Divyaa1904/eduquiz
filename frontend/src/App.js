import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filteredQuizzes, setFilteredQuizzes] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showScore, setShowScore] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); // 30s per question

  const customCategories = [
  { name: "Science", id: 17 },
  { name: "Technology", id: 18 },
  { name: "History", id: 23 },
  { name: "Sports", id: 21 },
  { name: "Geography", id: 22 },
  ];

  // ✅ Fetch quizzes
  useEffect(() => {
  // By default, load the first category (Science)
  axios
    .get(`https://opentdb.com/api.php?amount=10&category=${customCategories[0].id}&type=multiple`)
    .then((res) => {
      const formatted = res.data.results.map((q, index) => ({
        id: index + 1,
        question: q.question.replace(/&quot;|&#039;/g, "'"),
        options: [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5),
        correctAnswer: q.correct_answer,
        category: customCategories[0].name,
      }));
      setQuizzes(formatted);
      setCategories(customCategories.map((cat) => cat.name));
    })
    .catch((err) => console.error("❌ Error fetching trivia data:", err));
}, []);

  // ✅ Start quiz after selecting category
const startQuiz = async () => {
  if (!selectedCategory) return alert("Please select a category!");

  const selectedCat = customCategories.find(
    (cat) => cat.name === selectedCategory
  );

  // Choose API endpoint based on category
  const apiUrl =
    selectedCat.id === 0
      ? "https://opentdb.com/api.php?amount=10&type=multiple"
      : `https://opentdb.com/api.php?amount=10&category=${selectedCat.id}&type=multiple`;

  try {
    const res = await axios.get(apiUrl);

    const formatted = res.data.results.map((q, index) => ({
      id: index + 1,
      question: q.question.replace(/&quot;|&#039;/g, "'"),
      options: [...q.incorrect_answers, q.correct_answer].sort(
        () => Math.random() - 0.5
      ),
      correctAnswer: q.correct_answer,
      category: selectedCat.name,
    }));

    setFilteredQuizzes(formatted);
    setCurrentIndex(0);
    setScore(0);
    setShowScore(false);
    setTimeLeft(30);
  } catch (err) {
    console.error("❌ Error fetching quiz:", err);
    alert("Failed to load quiz questions. Try again!");
  }
};

  // ✅ Countdown timer logic
  useEffect(() => {
    if (!filteredQuizzes.length || showScore) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          nextQuestion();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [filteredQuizzes, currentIndex, showScore]);

  // ✅ Handle answer click
  const handleAnswer = (option) => {
  if (selected) return; // prevent double click
  setSelected(option);

  // check if correct
  const isCorrect = option === filteredQuizzes[currentIndex].correctAnswer;
  if (isCorrect) {
    setScore((prev) => prev + 1);
  }

  // Wait 0.3 seconds, then go to next question
  setTimeout(() => {
    if (currentIndex + 1 < filteredQuizzes.length) {
      setSelected(null);
      setCurrentIndex((prev) => prev + 1);
      setTimeLeft(30);
    } else {
      setShowScore(true);
    }
  }, 300);
  };

  // ✅ Move to next question
  const nextQuestion = () => {
    setSelected(null);
    setTimeLeft(30);
    if (currentIndex + 1 < filteredQuizzes.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowScore(true);
    }
  };

  // ✅ Category Selection Screen
  if (quizzes.length > 0 && filteredQuizzes.length === 0 && !showScore) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-lg w-full mx-auto p-10 bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl text-center"
        >
          <h1 className="text-4xl font-extrabold mb-6 bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
            EduQuiz
          </h1>
          <label className="text-lg mb-3 block text-gray-700 font-medium">
            Choose a Category:
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border-2 border-purple-300 px-4 py-2 rounded-md mb-5 w-full focus:ring-2 focus:ring-purple-400 outline-none"
          >
            <option value="">-- Select --</option>
            {categories.map((cat, i) => (
              <option key={i} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            onClick={startQuiz}
            disabled={!selectedCategory}
            className={`w-full py-3 rounded-xl font-semibold text-white transition-all ${
              selectedCategory
                ? "bg-gradient-to-r from-purple-600 to-pink-500 hover:scale-105"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Start Quiz
          </button>
        </motion.div>
      </div>
    );
  }

  // ✅ Final Score Screen
  if (showScore) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg w-full mx-auto p-10 bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl"
        >
          <h1 className="text-3xl font-bold mb-4 text-purple-700">
            Quiz Complete 🎉
          </h1>
          <p className="text-xl mb-6 text-gray-700">
            Your Score:{" "}
            <span className="font-bold text-pink-600">
              {score}
            </span>{" "}
            / {filteredQuizzes.length}
          </p>

          {/* Play Again */}
          <button
            onClick={() => {
              setCurrentIndex(0);
              setScore(0);
              setSelected(null);
              setShowScore(false);
              setTimeLeft(30);
            }}
            className="w-full py-3 mb-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-md hover:scale-105 transition-all"
          >
            🔁 Play Again
          </button>

          {/* Back to Categories */}
          <button
            onClick={() => {
              setSelectedCategory("");
              setFilteredQuizzes([]);
              setShowScore(false);
              setCurrentIndex(0);
              setScore(0);
              setSelected(null);
              setTimeLeft(30);
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold shadow-md hover:scale-105 transition-all"
          >
            ⬅️ Back to Categories
          </button>
        </motion.div>
      </div>
    );
  }

  if (filteredQuizzes.length === 0) {
    return (
      <h2 className="text-center mt-20 text-2xl font-semibold text-gray-700">
        Loading quiz...
      </h2>
    );
  }

  const quiz = filteredQuizzes[currentIndex];
  const progressWidth = (timeLeft / 30) * 100;

  // ✅ Quiz Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
      <div className="max-w-xl w-full mx-auto p-8 bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl relative">
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3 mb-5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 h-3 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressWidth}%` }}
          ></div>
        </div>

        {/* Timer */}
        <div className="absolute top-4 right-6 text-sm font-semibold text-gray-700">
          ⏳ {timeLeft}s
        </div>

        <h1 className="text-3xl font-extrabold text-center mb-6 bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
          Category: {selectedCategory}
        </h1>

        <AnimatePresence mode="wait">
          <motion.div
            key={quiz._id || quiz.question}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-lg font-semibold mb-6 text-gray-800">
              Q{currentIndex + 1}. {quiz.question}
            </h2>

            <ul className="space-y-3">
              {quiz.options.map((opt, i) => (
                <li key={i}>
                  <button
                    onClick={() => handleAnswer(opt)}
                    className={`w-full text-left px-5 py-3 rounded-xl border font-medium text-gray-800 transition-all duration-300 transform ${
                      selected
                        ? opt === quiz.correctAnswer
                          ? "bg-green-400 border-green-600 text-white scale-105"
                          : opt === selected
                          ? "bg-red-400 border-red-600 text-white scale-105"
                          : "bg-gray-100"
                        : "bg-white hover:bg-purple-100 hover:scale-105"
                    }`}
                  >
                    {opt}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}

export default App;