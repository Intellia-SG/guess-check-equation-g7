/* =========================================================================
   AUDIO MAP — Mapping fixed text keys to audio files or speech text
   Every line here is (a) shown/heard in the UI and (b) pre-generated offline
   by `npm run generate-audio` (scripts/generate_audio.js) into
   public/assets/audio/<key>.mp3.  Paragraph + question text ONLY — never titles.
   ========================================================================= */
const f = key => `/assets/audio/${key}.mp3`;

export const AUDIO_MAP = {
  /* ------------------------------ WONDER ------------------------------ */
  "wonder_1": {
    text: "Ever wondered how you can find a secret number between 1 and 100 in only 7 guesses? How can a wrong guess still bring us closer to the right answer?",
    style: "question",
    file: f("wonder_1")
  },

  /* ------------------------------ STORY ------------------------------- */
  "story_1": {
    text: "Every great problem solver starts the same way: with a guess! Detectives, engineers, and scientists all make a smart guess, check it, and then improve it. Today we will use that superpower to crack mystery numbers and equations.",
    style: "statement",
    file: f("story_1")
  },
  "story_2": {
    text: "Guess and check has three steps. First, guess a sensible number. Second, check it in the problem. Third, improve: if the result is too low, guess higher. If it is too high, guess lower. Repeat until it fits!",
    style: "emphasis",
    file: f("story_2")
  },
  "story_3": {
    text: "Let's organise our guesses in a table. Leo sold 12 tickets for 69 dollars. Adult tickets cost 7 dollars and child tickets cost 4 dollars. Guess 5 adults gives 63 dollars, too low. Guess 8 adults gives 72 dollars, too high. Guess 7 adults gives exactly 69 dollars. Perfect!",
    style: "statement",
    file: f("story_3")
  },
  "story_4": {
    text: "An equation is like a balance. The equals sign says both sides weigh the same. In x plus 7 equals 15, the letter x is a mystery number. The solution is the value of x that keeps the balance perfect. Here, x equals 8!",
    style: "celebration",
    file: f("story_4")
  },
  "story_5": {
    text: "Let's crack 3 x plus 5 equals 32. Try x equals 6: 3 times 6 plus 5 is 23. Too low! Try x equals 10: that gives 35. Too high! Try x equals 9: 27 plus 5 is 32. Balanced! So x equals 9 is the solution.",
    style: "emphasis",
    file: f("story_5")
  },
  "story_6": {
    text: "Trap the answer between a guess that is too low and one that is too high, then test the middle. For x squared equals 30, 5 squared is 25, too low, and 6 squared is 36, too high. So x is between 5 and 6. Zoom in: 5.4 squared is 29.16 and 5.5 squared is 30.25. So x is about 5.5, to one decimal place.",
    style: "emphasis",
    file: f("story_6")
  },
  "story_7": {
    text: "Algebra is guess and check made powerful! Back to the tickets: let x be the number of adult tickets. Then 7 x plus 4 times, 12 minus x, equals 69. Simplify: 3 x plus 48 equals 69, so 3 x equals 21, and x equals 7. Always do the same thing to both sides, then check by putting your answer back in!",
    style: "encouragement",
    file: f("story_7")
  },
  "story_8": {
    text: "Awesome job! You now know how to guess, check, and improve, and how equations stay balanced. Now step into the simulation lab to weigh mystery bags, squeeze number zones, and solve puzzles on your own!",
    style: "celebration",
    file: f("story_8")
  },

  /* --------------------------- SIMULATION LAB -------------------------- */
  "sim_1_1": {
    text: "A mystery bag holds x marbles. The scale shows x plus 7 equals 15. Slide your guess and watch the scale tip until it balances!",
    style: "encouragement",
    file: f("sim_1_1")
  },
  "sim_1_2": {
    text: "Solve 3 x plus 5 equals 32. Pick a guess for x, press Check, and use the meter to see how far off you are. Use each clue to guess smarter!",
    style: "encouragement",
    file: f("sim_1_2")
  },
  "sim_1_3": {
    text: "Leo sold 10 tickets for 59 dollars. Adult tickets cost 8 dollars and child tickets cost 5 dollars. Choose the number of adult tickets, check the total, and fill the table!",
    style: "encouragement",
    file: f("sim_1_3")
  },
  "sim_2_1": {
    text: "Solve 4 x minus 3 equals 29. Type a guess, work out the left side yourself, then pick the verdict. Keep going until you hit 29!",
    style: "statement",
    file: f("sim_2_1")
  },
  "sim_2_2": {
    text: "Solve x squared plus x equals 72. Tap a number tile to test it. Every test crosses out a whole zone of wrong answers. Squeeze until you find the winner!",
    style: "statement",
    file: f("sim_2_2")
  },
  "sim_2_3": {
    text: "Solve x squared equals 30 to one decimal place. Find the two whole numbers, zoom in on the tenths, then test the midpoint to pick the winner!",
    style: "statement",
    file: f("sim_2_3")
  },
  "sim_3_1": {
    text: "Zara's jar has 15 coins, all 5 cent or 10 cent coins, worth 105 cents in total. Pick the right equation, test guesses, then enter how many 10 cent coins there are!",
    style: "question",
    file: f("sim_3_1")
  },
  "sim_3_2": {
    text: "Mia has 20 dollars and saves 5 dollars a week. Leo has 50 dollars and saves 2 dollars a week. After how many weeks will they have the same amount? Build it, test it, solve it!",
    style: "question",
    file: f("sim_3_2")
  },
  "sim_3_3": {
    text: "A rectangle's length is 5 centimetres more than its width, and its perimeter is 58 centimetres. Find the width. Pick the equation, test guesses, then answer!",
    style: "question",
    file: f("sim_3_3")
  },

  /* ------------------------------ REFLECT ------------------------------ */
  "reflect_1": {
    text: "Great work completing the module! In your own words, explain how guess and check works and how an equation stays balanced. Use an example!",
    style: "thinking",
    file: f("reflect_1")
  },

  /* ---------------------- SHORT FEEDBACK LINES (SFX) -------------------- */
  "fb_correct_1": { text: "Correct! Brilliant guess and check thinking!", style: "celebration", file: f("fb_correct_1") },
  "fb_correct_2": { text: "Yes! Your check confirms it!", style: "celebration", file: f("fb_correct_2") },
  "fb_correct_3": { text: "Spot on! Both sides balance!", style: "celebration", file: f("fb_correct_3") },
  "fb_wrong_1": { text: "Not quite! Check again and improve your guess.", style: "encouragement", file: f("fb_wrong_1") },
  "fb_wrong_2": { text: "Almost! Use the clue to guess smarter.", style: "encouragement", file: f("fb_wrong_2") },
  "fb_balanced": { text: "Balanced! You found the solution!", style: "celebration", file: f("fb_balanced") },
  "fb_too_low": { text: "Too low! Try a bigger number.", style: "encouragement", file: f("fb_too_low") },
  "fb_too_high": { text: "Too high! Try a smaller number.", style: "encouragement", file: f("fb_too_high") },
  "fb_solved": { text: "Awesome! You cracked it!", style: "celebration", file: f("fb_solved") },
  "fb_zone": { text: "Great squeezing! Only one tile left!", style: "celebration", file: f("fb_zone") },
  "fb_zoom": { text: "Nice zoom! The answer is getting closer!", style: "encouragement", file: f("fb_zoom") },
  "fb_reflect": { text: "Outstanding reflection! Lesson complete!", style: "celebration", file: f("fb_reflect") }
};
