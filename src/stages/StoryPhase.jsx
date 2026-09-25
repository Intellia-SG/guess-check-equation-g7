import React, { useState, useEffect } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration } from '../audio.js';

const STORY_SLIDES = [
  {
    id: 1,
    title: "The Secret Art of Smart Guessing",
    audioKey: "story_1",
    image: "/assets/images/slide1.png",
    body: "Every great problem solver starts the same way: with a guess! Detectives, engineers, and scientists all make a smart guess, check it, and then improve it. Today we will use that superpower to crack mystery numbers and equations.",
    quote: "A wrong guess is a clue, not a failure!",
    bubble: "Let's turn smart guesses into answers!"
  },
  {
    id: 2,
    title: "Guess → Check → Improve",
    audioKey: "story_2",
    image: "/assets/images/slide2.png",
    body: "Guess and check has three steps. First, GUESS a sensible number. Second, CHECK it in the problem. Third, IMPROVE: if the result is too low, guess higher. If it is too high, guess lower. Repeat until it fits!",
    quote: "Too low → go higher.  Too high → go lower.",
    bubble: "Every check tells you which way to go!"
  },
  {
    id: 3,
    title: "Organise with a Guess-and-Check Table",
    audioKey: "story_3",
    image: "/assets/images/slide3.png",
    body: "Leo sold 12 tickets for $69. Adult tickets cost $7 and child tickets cost $4. Guess 5 adults: $63, too low. Guess 8 adults: $72, too high. Guess 7 adults: $69. Perfect!",
    quote: "Table it: Guess | Check | Too low / Too high / ✓",
    bubble: "A table keeps your guesses neat and your thinking clear!"
  },
  {
    id: 4,
    title: "What Is an Equation?",
    audioKey: "story_4",
    image: "/assets/images/slide4.png",
    body: "An equation is like a balance. The equals sign says both sides weigh the same. In x + 7 = 15, the letter x is a mystery number. The solution is the value of x that keeps the balance perfect.",
    quote: "Solution = the value that makes both sides equal.",
    bubble: "x = 8 works because 8 + 7 = 15!"
  },
  {
    id: 5,
    title: "Guess & Check on an Equation",
    audioKey: "story_5",
    image: "/assets/images/slide5.png",
    body: "Let's crack 3x + 5 = 32. Try x = 6: 3 × 6 + 5 = 23, too low! Try x = 10: 3 × 10 + 5 = 35, too high! Try x = 9: 27 + 5 = 32. Balanced!",
    quote: "x = 9 makes 3x + 5 = 32 true.",
    bubble: "The gap between results tells you how far to move!"
  },
  {
    id: 6,
    title: "Squeeze the Answer & Zoom In",
    audioKey: "story_6",
    image: "/assets/images/slide6.png",
    body: "Trap the answer between a guess that is too low and one that is too high, then test the middle. For x² = 30: 5² = 25 (low) and 6² = 36 (high), so x is between 5 and 6. Zoom in: 5.4² = 29.16 and 5.5² = 30.25, so x ≈ 5.5.",
    quote: "Squeeze the gap until the answer pops out!",
    bubble: "Each guess shrinks the search zone!"
  },
  {
    id: 7,
    title: "From Guessing to Algebra",
    audioKey: "story_7",
    image: "/assets/images/slide7.png",
    body: "Back to the tickets: let x = adult tickets. Then 7x + 4(12 − x) = 69. Simplify: 3x + 48 = 69, so 3x = 21 and x = 7. Do the same thing to both sides to keep the balance, then check your answer!",
    quote: "Balance rule: whatever you do to one side, do to the other.",
    bubble: "Always check by putting your answer back in!"
  },
  {
    id: 8,
    title: "Step Into the Simulation Lab!",
    audioKey: "story_8",
    image: "/assets/images/slide8.png",
    body: "Awesome job! You now know how to guess, check, and improve, and how equations stay balanced. Now step into the lab to weigh mystery bags, squeeze number zones, and solve puzzles on your own!",
    quote: "Ready to test your guess-and-check skills?",
    bubble: "Click below to enter the interactive lab!"
  }
];

export function StoryPhase({ muted, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = STORY_SLIDES[slideIdx];

  useEffect(() => {
    if (onSlideChange) {
      onSlideChange(slideIdx + 1, STORY_SLIDES.length);
    }
  }, [slideIdx, onSlideChange]);

  useEffect(() => {
    const audioData = AUDIO_MAP[slide.audioKey];
    if (audioData) {
      narrate(audioData, !muted);
    }
    return () => stopNarration();
  }, [slideIdx, muted]);

  const goNext = () => {
    if (slideIdx < STORY_SLIDES.length - 1) {
      setSlideIdx(i => i + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx(i => i - 1);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Story Card with Maximum Grade 4 Visual Legibility & Scaled Image */}
      <div className="w-full max-w-5xl max-h-[92vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 items-center fade-in-up z-20 my-auto overflow-hidden">
        {/* Left Column: Extra Large Image Illustration */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 h-80 sm:h-[420px] md:h-[450px] w-full bg-black/40 flex items-center justify-center shrink-0">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover rounded-3xl hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Right Column: Extra Large Typography & Callout Pills */}
        <div className="flex flex-col items-start text-left justify-center gap-[18px] overflow-y-auto max-h-full py-1">
          {/* Slide Title */}
          <h2 className="font-display font-900 text-3xl sm:text-4xl md:text-5xl text-amber-400 leading-tight drop-shadow-md">
            {slide.title}
          </h2>

          {/* Body Narrative */}
          <p className="text-slate-100 text-xl sm:text-2xl leading-relaxed font-extrabold drop-shadow-sm">
            {slide.body}
          </p>

          {/* Pull-Quote Sparkle Pill */}
          <div className="w-full bg-[#1e0e45] border-2 border-amber-400/60 rounded-2xl px-6 py-3.5 text-center text-amber-300 font-display font-900 text-lg sm:text-xl flex items-center justify-center gap-3 shadow-lg">
            <span className="shrink-0 text-2xl">✨</span>
            <span className="leading-snug">"{slide.quote}"</span>
            <span className="shrink-0 text-2xl">✨</span>
          </div>

          {/* Mascot Speech Bubble Pill */}
          <div className="flex items-center gap-4 w-full mt-1">
            <div className="w-16 h-16 rounded-full bg-amber-400 flex items-center justify-center text-4xl shadow-lg shrink-0">
              🦁
            </div>
            <div className="bg-white text-[#0c031d] rounded-2xl px-7 py-3.5 font-display font-900 text-lg sm:text-xl shadow-xl flex-1 text-left leading-snug">
              {slide.bubble}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Row: Back, Dots, Next */}
      <div className="w-full max-w-4xl flex items-center justify-between mt-3 z-20 shrink-0">
        <button
          onClick={goPrev}
          disabled={slideIdx === 0}
          className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/30 text-white font-display font-900 text-xl sm:text-2xl px-10 py-4 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-xl hover:scale-105"
        >
          ← Back
        </button>

        {/* Dots Indicator */}
        <div className="flex items-center gap-3.5">
          {STORY_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIdx(i)}
              className={`rounded-full transition-all cursor-pointer ${
                i === slideIdx
                  ? 'w-[18px] h-[18px] bg-amber-400 shadow-[0_0_18px_rgba(250,204,21,0.9)]'
                  : 'w-3.5 h-3.5 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          className="btn-gold text-xl sm:text-2xl px-11 py-4 font-900 flex items-center gap-2 shadow-[0_0_35px_rgba(250,204,21,0.85)] hover:scale-105"
        >
          <span>{slideIdx === STORY_SLIDES.length - 1 ? 'Enter Lab 🧪' : 'Next'}</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
