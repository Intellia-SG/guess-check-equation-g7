import React, { useState, useCallback } from 'react';
import { setMuted, stopNarration } from './audio.js';
import { TopNav } from './components/TopNav.jsx';
import { IntroModal } from './stages/IntroPhase.jsx';
import { WonderPhase } from './stages/WonderPhase.jsx';
import { StoryPhase } from './stages/StoryPhase.jsx';
import { SimulatePhase } from './stages/SimulatePhase.jsx';
import { PlayWorldSelect, PlayQuiz } from './stages/PlayPhase.jsx';
import { ReflectPhase, CelebrationScreen } from './stages/ReflectPhase.jsx';

export function App() {
  const [phase, setPhase] = useState('intro');
  const [muted, setMutedState] = useState(false);
  const [xp, setXp] = useState(0);
  const [simCompleted, setSimCompleted] = useState([false, false, false]);
  const [worldResults, setWorldResults] = useState(Array(10).fill(null));
  const [activeWorld, setActiveWorld] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [storySlideInfo, setStorySlideInfo] = useState(null);

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const hasProgress = xp > 0 || totalStars > 0 || simCompleted.some(Boolean);

  const toggleMute = () => {
    setMutedState(m => {
      setMuted(!m);
      return !m;
    });
  };

  const resetProgress = () => {
    stopNarration();
    setXp(0);
    setSimCompleted([false, false, false]);
    setWorldResults(Array(10).fill(null));
    setBestStreak(0);
    setDone(false);
    setStorySlideInfo(null);
    setActiveWorld(0);
  };

  const reset = () => {
    resetProgress();
    setPhase('intro');
  };

  const handleSlideChange = useCallback((current, total) => {
    setStorySlideInfo(prev => (prev && prev.current === current && prev.total === total ? prev : { current, total }));
  }, []);

  const goPhase = key => {
    if (key !== 'story') setStorySlideInfo(null);
    if (key === 'play' || key === 'practice') {
      setPhase('play-worlds');
    } else {
      setPhase(key);
    }
  };

  const completeStation = idx => {
    setSimCompleted(prev => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const finishQuiz = (idx, starsEarned) => {
    if (starsEarned != null) {
      setWorldResults(prev => {
        const next = [...prev];
        next[idx] = Math.max(next[idx] || 0, starsEarned);
        return next;
      });
    }
    setPhase('play-worlds');
  };

  return (
    <div className="app-container w-screen h-screen">
      {/* Top Navbar (Hidden on Intro & Celebration screens) */}
      {phase !== 'intro' && !done && (
        <TopNav
          phase={phase === 'play-quiz' || phase === 'play-worlds' ? 'play' : phase}
          muted={muted}
          onToggleMute={toggleMute}
          onHome={reset}
          onGoPhase={goPhase}
          slideInfo={phase === 'story' ? storySlideInfo : null}
          hasProgress={hasProgress}
        />
      )}

      {/* Main Viewport Content Area (dynamically padded by --header-h via .app-main) */}
      <main className={`flex-1 min-h-0 flex flex-col relative overflow-hidden ${phase !== 'intro' && !done ? 'app-main' : ''}`}>
        {phase === 'intro' && (
          <IntroModal
            muted={muted}
            onBegin={() => {
              resetProgress();
              setPhase('wonder');
            }}
          />
        )}

        {phase === 'wonder' && (
          <WonderPhase muted={muted} onNext={() => setPhase('story')} />
        )}

        {phase === 'story' && (
          <StoryPhase
            muted={muted}
            onSlideChange={handleSlideChange}
            onDone={() => {
              setStorySlideInfo(null);
              setPhase('simulate');
            }}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase
            muted={muted}
            simCompleted={simCompleted}
            onCompleteStation={completeStation}
            onNext={() => setPhase('play-worlds')}
          />
        )}

        {phase === 'play-worlds' && !done && (
          <PlayWorldSelect
            muted={muted}
            worldResults={worldResults}
            onPlay={i => {
              setActiveWorld(i);
              setPhase('play-quiz');
            }}
            onGoReflect={() => setPhase('reflect')}
          />
        )}

        {phase === 'play-quiz' && (
          <PlayQuiz
            worldIndex={activeWorld}
            muted={muted}
            addXp={n => setXp(x => x + n)}
            onStreak={s => setBestStreak(b => Math.max(b, s))}
            onFinish={finishQuiz}
          />
        )}

        {phase === 'reflect' && !done && (
          <ReflectPhase
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            worldResults={worldResults}
            muted={muted}
            onComplete={() => setDone(true)}
          />
        )}

        {done && (
          <CelebrationScreen
            xp={xp}
            stars={totalStars}
            muted={muted}
            onRestart={reset}
          />
        )}
      </main>
    </div>
  );
}
