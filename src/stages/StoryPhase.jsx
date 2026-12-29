import React, { useState, useEffect, useRef } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration, playClickSound } from '../audio.js';

const STORY_SECTIONS = [
  {
    section: 'A',
    panel: 1,
    title: "Guess, Check & Improve at the School Fair",
    audioKey: "story_3",
    image: "/assets/images/story_a.jpg",
    imageEmoji: "🎟️",
    imageBg: "#2d1b6b",
    text: "Zara and Leo are running the School Movie Night ticket booth! They sold 12 tickets for $69. Adult tickets cost $7 and child tickets cost $4. Instead of guessing wildly, they organise a Guess & Check table: 5 adults gives $63 (too low), 8 adults gives $72 (too high), and 7 adults gives $69 (spot on!). Every wrong guess narrows down the right answer!",
    highlight: "Too low → go higher. Too high → go lower. Every check is a clue!",
    character: "Zara",
    characterEmoji: "👧",
    bubble: "A wrong guess isn't a mistake — it points us straight toward the answer!"
  },
  {
    section: 'B',
    panel: 2,
    title: "Balancing Mystery Parcels & Equations",
    audioKey: "story_5",
    image: "/assets/images/slide5.png",
    imageEmoji: "⚖️",
    imageBg: "#1a0f4e",
    text: "At the School Science Fair, an equation works just like a two-pan balance scale. The equals sign (=) means both pans weigh the exact same! In 3x + 5 = 32, x is the mystery weight. Trying x = 6 gives 23 (too light!). Trying x = 10 gives 35 (too heavy!). Trying x = 9 gives 32 — perfectly balanced! For tougher puzzles like x² = 30, trap x between too-low (5) and too-high (6), then zoom in!",
    highlight: "An equation stays balanced only when both sides equal the exact same value!",
    character: "Leo",
    characterEmoji: "👦",
    bubble: "Watch the scale tip! Too light means guess bigger; too heavy means guess smaller."
  },
  {
    section: 'C',
    panel: 3,
    title: "From Real Stories to Equations",
    audioKey: "story_7",
    image: "/assets/images/slide7.png",
    imageEmoji: "🕵️",
    imageBg: "#0d0a2e",
    text: "How do math detectives crack multi-clue puzzles fast? Turn the real-world story into an equation! Back at the ticket booth, if x = adult tickets, then 7x + 4(12 − x) = 69, which simplifies to 3x + 48 = 69. Taking 48 from both sides leaves 3x = 21, so x = 7. Whether it's charity jar coins, weekly savings, or a garden fence, always check by plugging your answer back in!",
    highlight: "Write the equation from the clues, test smart guesses, and check your answer!",
    character: "Maya",
    characterEmoji: "👩‍🔬",
    bubble: "Do the same thing to both sides to keep the balance — then verify!"
  }
];

export function StoryPhase({ muted, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [imageError, setImageError] = useState(false);
  const slide = STORY_SECTIONS[slideIdx];

  const slideChangeRef = useRef(onSlideChange);
  slideChangeRef.current = onSlideChange;

  useEffect(() => {
    if (slideChangeRef.current) {
      slideChangeRef.current(slideIdx + 1, STORY_SECTIONS.length);
    }
    setImageError(false);
  }, [slideIdx]);

  useEffect(() => {
    const audioData = AUDIO_MAP[slide.audioKey];
    if (audioData) {
      narrate(audioData, !muted);
    }
    return () => stopNarration();
  }, [slideIdx, muted, slide.audioKey]);

  const goNext = () => {
    playClickSound();
    if (slideIdx < STORY_SECTIONS.length - 1) {
      setSlideIdx(i => i + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    playClickSound();
    if (slideIdx > 0) setSlideIdx(i => i - 1);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Story Glass Card — Reference Zip Layout (No vertical scroll overflow) */}
      <div className="story-card-container w-full max-w-5xl h-full bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col justify-between fade-in-up z-20 my-auto overflow-hidden">
        {/* Top Header Row: Section Counter & Title + 3 Section Pills (A, B, C) */}
        <div className="w-full flex items-center justify-between border-b border-white/15 pb-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs sm:text-sm font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Section {slide.section}
            </span>
            <span className="text-amber-400 text-sm sm:text-base font-black uppercase tracking-wider">
              Slide {slide.panel} of {STORY_SECTIONS.length}
            </span>
            <span className="text-white/30 hidden sm:inline">•</span>
            <span className="text-purple-300 text-sm sm:text-base font-extrabold hidden sm:inline">
              Zara &amp; Leo's Mystery Desk
            </span>
          </div>

          <div className="flex items-center gap-2">
            {STORY_SECTIONS.map((s, i) => (
              <button
                key={s.section}
                onClick={() => {
                  playClickSound();
                  setSlideIdx(i);
                }}
                className={`h-7 px-3 rounded-full font-display font-black text-xs transition-all cursor-pointer ${
                  i === slideIdx
                    ? 'bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(250,204,21,0.75)]'
                    : 'bg-white/15 text-slate-200 hover:bg-white/30'
                }`}
                title={`Go to Section ${s.section}: ${s.title}`}
              >
                {s.section}
              </button>
            ))}
          </div>
        </div>

        {/* Middle Two-Column Body Content (Matches Reference Zip StoryPhase) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-stretch flex-1 min-h-0 py-2.5 overflow-hidden">
          {/* Left Column: Graphic Illustration + Character Dialogue Bubble */}
          <div className="md:col-span-5 flex flex-col h-full justify-between gap-3 overflow-hidden">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-white/20 flex-1 w-full bg-black/40 flex items-center justify-center min-h-[170px]">
              {!imageError ? (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.title}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover rounded-2xl hover:scale-105 transition-transform duration-700 ease-out"
                />
              ) : (
                <div
                  style={{ backgroundColor: slide.imageBg || '#1e0e45' }}
                  className="w-full h-full flex flex-col items-center justify-center p-4 text-center select-none"
                >
                  <span className="text-5xl sm:text-6xl mb-2 drop-shadow-lg animate-bounce">
                    {slide.imageEmoji}
                  </span>
                  <span className="font-display font-black text-lg sm:text-xl text-amber-300">
                    {slide.title}
                  </span>
                </div>
              )}
            </div>

            {/* Character Dialogue Bubble */}
            <div className="w-full bg-[#1e0e45]/95 border-2 border-amber-400/50 rounded-2xl px-3.5 py-2.5 flex items-center gap-3 backdrop-blur-md shadow-lg shrink-0">
              <span className="text-2xl sm:text-3xl shrink-0">{slide.characterEmoji}</span>
              <div className="text-left flex-1 min-w-0">
                <span className="text-xs font-mono font-black text-amber-400 block tracking-wider uppercase mb-0.5">
                  {slide.character}:
                </span>
                <span className="text-sm sm:text-base font-extrabold text-amber-100 leading-snug block">
                  "{slide.bubble}"
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative Typography & Takeaway Pill */}
          <div className="md:col-span-7 flex flex-col justify-between h-full gap-3 overflow-y-auto pr-1">
            <div className="flex-1 flex flex-col justify-center">
              <h2 className="font-display font-black text-2xl sm:text-3xl md:text-4xl text-amber-300 leading-tight mb-3 drop-shadow-[0_2px_12px_rgba(250,204,21,0.3)]">
                {slide.title}
              </h2>

              <p className="text-slate-100 text-sm sm:text-base md:text-lg lg:text-[1.16rem] leading-relaxed sm:leading-loose font-bold tracking-normal">
                {slide.text}
              </p>
            </div>

            {/* Pull-Quote Sparkle Pill */}
            <div className="w-full bg-[#200f48]/90 border-2 border-amber-400/60 rounded-2xl px-4 py-3 text-center text-amber-300 font-display font-black text-sm sm:text-base md:text-lg flex items-center justify-center gap-2.5 shadow-xl shrink-0">
              <span className="text-lg">✨</span>
              <span className="leading-snug">{slide.highlight}</span>
              <span className="text-lg">✨</span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation Buttons Row */}
        <div className="w-full flex items-center justify-between pt-2.5 border-t border-white/15 shrink-0">
          <button
            onClick={goPrev}
            disabled={slideIdx === 0}
            className="btn-secondary text-sm sm:text-base font-extrabold px-6 py-2.5 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
          >
            ← Back
          </button>

          <span className="text-xs sm:text-sm font-extrabold text-slate-300 hidden sm:inline">
            Section {slide.section}: <strong className="text-white">{slide.title}</strong>
          </span>

          <button
            onClick={goNext}
            className="btn-gold font-display font-black text-sm sm:text-base px-7 py-2.5 rounded-full shadow-[0_0_20px_rgba(250,204,21,0.6)] hover:scale-105 transition cursor-pointer flex items-center gap-2"
          >
            <span>
              {slideIdx === STORY_SECTIONS.length - 1 ? 'Enter Simulation Lab 🧪' : `Next: Section ${STORY_SECTIONS[slideIdx + 1].section}`}
            </span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
