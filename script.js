
// Narrator speech function
function speakText(text) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.pitch = 1;

    // select a female voice
    const voices = speechSynthesis.getVoices();
    const femaleVoice = voices.find(voice =>
      voice.name.toLowerCase().includes('female') ||
      voice.name.toLowerCase().includes('woman') ||
      voice.name.toLowerCase().includes('zira')
    );
    if (femaleVoice) utterance.voice = femaleVoice;

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }
}

// ensure voices are loaded
speechSynthesis.onvoiceschanged = () => {};


/* ============================================
   Save the Pond — Game Logic (Vanilla JS)
   ============================================
   To add a new worksheet, just add more
   objects to the "questions" array below.
   "answer: true"  = the action is a GOOD idea
   "answer: false" = the action is a BAD idea
   ============================================ */

const questions = [
  { statement: "Throw rubbish only in dustbins.",                      answer: true  },
  { statement: "Throw plastic bags into the pond.",                    answer: false },
  { statement: "Tell elders not to wash clothes in the pond.",         answer: true  },
  { statement: "Pluck lotus or water lily leaves for fun.",            answer: false },
  { statement: "Remove floating plastic with adult supervision.",      answer: true  },
  { statement: "Feed fish with food wrappers.",                        answer: false },
  { statement: "Plant more trees around the pond.",                    answer: true  },
  { statement: "Wash clothes or utensils in pond water.",              answer: false },
  { statement: "Spread awareness to keep the pond clean.",             answer: true  },
  { statement: "Observe plants and animals without harming them.",     answer: true  }
  
];

/* ============================================
   Story dialogue spoken by the boy character.
   Tap the screen to move to the next line.
   Lines 1-4 = the story, lines 5-6 = the
   question, line 7 = how to play.
   ============================================ */

const storyLines = [
  "Roshan and his classmates visited a nearby pond for their science project.",
  "They observed beautiful lotus and water lily plants floating on the surface and thin underwater plants like hydrilla swaying gently in the water.",
  "But Roshan noticed something worrying \u2014 people living nearby were washing clothes in the pond and throwing plastic bags into the water.",
  "After a few weeks, many floating plants had turned yellow, the water looked dirty and some small fish were found dead near the pond.",
  "How should Roshan and his friends respond to this situation so that aquatic plants and animals can survive?",
  "What values will they show through their actions?",
  "Tap TRUE for the right actions and FALSE for the wrong ones to help the pond be restored."
];

/* ============================================
   Result badge pictures (image files in the
   "images" folder). One picture per score level.
   ============================================ */

const badgeImages = {
  trophy: "images/trophy.png",   // perfect score
  star:   "images/star.png",     // great job
  frog:   "images/frog.png",     // good work
  sprout: "images/sprout.png",   // you are learning
  drop:   "images/drop.png"      // keep trying
};

/* ---------- game state ---------- */
let currentLine = 0;       // which story line is showing
let currentQuestion = 0;   // which question we are on
let userAnswers = [];      // stores true/false picked by the child

/* ---------- screen elements ---------- */
const startScreen = document.getElementById("start-screen");
const storyScreen = document.getElementById("story-screen");
const questionScreen = document.getElementById("question-screen");
const resultScreen = document.getElementById("result-screen");

/* ---------- story elements ---------- */
const storyLayout = document.querySelector(".story-layout");
const speechBubble = document.getElementById("speech-bubble");
const dialogueText = document.getElementById("dialogue-text");
const dialogueDots = document.getElementById("dialogue-dots");
const tapHint = document.getElementById("tap-hint");
const playBtn = document.getElementById("play-btn");

/* ---------- question elements ---------- */
const statementBox = document.getElementById("statement-box");
const statementText = document.getElementById("statement-text");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");

/* ---------- result elements ---------- */
const totalCount = document.getElementById("total-count");
const correctCount = document.getElementById("correct-count");
const wrongCount = document.getElementById("wrong-count");
const scorePercent = document.getElementById("score-percent");
const feedbackMessage = document.getElementById("feedback-message");
const resultBadge = document.getElementById("result-badge");

/* ---------- buttons ---------- */
const startBtn = document.getElementById("start-btn");
const trueBtn = document.getElementById("true-btn");
const falseBtn = document.getElementById("false-btn");
const replayBtn = document.getElementById("replay-btn");

/* ---------- helper: show one screen, hide the rest ---------- */
function showScreen(screen) {
  startScreen.classList.remove("active");
  storyScreen.classList.remove("active");
  questionScreen.classList.remove("active");
  resultScreen.classList.remove("active");
  screen.classList.add("active");
}

/* ============================================
   STORY SCREEN
   ============================================ */

/* Start button -> open the story screen with line 1 */
function openStory() {
  currentLine = 0;
  playBtn.classList.add("hidden");
  tapHint.classList.remove("hidden");

  // build one progress dot per story line
  dialogueDots.innerHTML = "";
  for (let i = 0; i < storyLines.length; i++) {
    const dot = document.createElement("span");
    dot.className = "dot";
    dialogueDots.appendChild(dot);
  }

  showScreen(storyScreen);
  showLine();
}

/* show the current story line in the speech bubble */
function showLine() {
  dialogueText.textContent = storyLines[currentLine];
  speakText(storyLines[currentLine]);

  // light up the progress dots
  const dots = dialogueDots.children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].className = "dot";                 // reset
    if (i < currentLine)   dots[i].className = "dot done";
    if (i === currentLine) dots[i].className = "dot active";
  }

  // replay the bubble pop animation
  speechBubble.style.animation = "none";
  void speechBubble.offsetWidth;   // restart trick
  speechBubble.style.animation = "";

  // on the LAST line: hide the tap hint, show the Let's Play button
  if (currentLine === storyLines.length - 1) {
    tapHint.classList.add("hidden");
    playBtn.classList.remove("hidden");
  }
}

/* tap anywhere on the story screen -> next line */
function nextLine() {
  if (currentLine < storyLines.length - 1) {
    currentLine = currentLine + 1;
    showLine();
  }
}

/* ============================================
   TRUE / FALSE GAME
   ============================================ */

function startGame() {
  currentQuestion = 0;
  userAnswers = [];
  showScreen(questionScreen);
  showQuestion();
}

/* ---------- show the current question ---------- */
function showQuestion() {
  const question = questions[currentQuestion];
  statementText.textContent = question.statement;

  // speak once per question
  speakText(question.statement);

  progressText.textContent = "Question " + (currentQuestion + 1) + " of " + questions.length;
  const percentDone = (currentQuestion / questions.length) * 100;
  progressFill.style.width = percentDone + "%";
}

/* ---------- when the child taps TRUE or FALSE ---------- */
function selectAnswer(choice) {
  // store the answer internally (no right/wrong shown yet)
  userAnswers.push(choice);
  currentQuestion = currentQuestion + 1;

  if (currentQuestion < questions.length) {
    // small fade animation, then show the next statement
    statementBox.classList.add("fade-out");
    setTimeout(function () {
      statementBox.classList.remove("fade-out");
      showQuestion();
    }, 250);
  } else {
    showResults();
  }
}

/* ---------- count the score and show results ---------- */
function showResults() {
  let correct = 0;

  for (let i = 0; i < questions.length; i++) {
    if (userAnswers[i] === questions[i].answer) {
      correct = correct + 1;
    }
  }

  const total = questions.length;
  const wrong = total - correct;
  const percent = Math.round((correct / total) * 100);

  totalCount.textContent = total;
  correctCount.textContent = correct;
  wrongCount.textContent = wrong;
  scorePercent.textContent = "Score: " + percent + "%";
  feedbackMessage.textContent = getFeedback(correct, total);
  resultBadge.src = getBadgeImage(correct, total);

  showScreen(resultScreen);
}

/* ---------- feedback message based on score ---------- */
function getFeedback(correct, total) {
  if (correct === total) {
    return "Pond Protector! Your ideas help keep nature safe.";
  } else if (correct >= 8) {
    return "Great Job! You understand how to protect the pond.";
  } else if (correct >= 6) {
    return "Good Work! Keep learning how to care for nature.";
  } else if (correct >= 4) {
    return "You're learning! Try again and help the pond even more.";
  } else {
    return "Your ideas need improvement. Let's learn how to protect plants and animals.";
  }
}

/* ---------- pick the badge image based on score ---------- */
function getBadgeImage(correct, total) {
  if (correct === total) return badgeImages.trophy;
  if (correct >= 8) return badgeImages.star;
  if (correct >= 6) return badgeImages.frog;
  if (correct >= 4) return badgeImages.sprout;
  return badgeImages.drop;
}

/* ---------- button clicks ---------- */
startBtn.addEventListener("click", openStory);     // Start -> story screen
storyLayout.addEventListener("click", nextLine);   // tap anywhere -> next line
playBtn.addEventListener("click", function (event) {
  event.stopPropagation();   // don't also count as a "next line" tap
  startGame();               // Let's Play -> the true/false game
});
replayBtn.addEventListener("click", () => {
  const total = questions.length;
  const correct = userAnswers.filter((ans, i) => ans === questions[i].answer).length;

  if (correct === total) {
    // All correct -> go to start screen
    showScreen(startScreen);
  } else {
    // Any wrong -> reset quiz
    startGame();
  }
});
trueBtn.addEventListener("click", function () { selectAnswer(true); });
falseBtn.addEventListener("click", function () { selectAnswer(false); });

// Add this line to allow the child to tap the question box and hear it again
statementBox.addEventListener("click", () => {
  speakText(questions[currentQuestion].statement);
});

// Speak the question when the mouse hovers over it (desktop only)
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  statementBox.addEventListener("mouseenter", () => {
    speakText(questions[currentQuestion].statement);
  });
}

if (userAnswers.every((ans, i) => ans === questions[i].answer)) {
  replayBtn.textContent = "Play Again";
} else {
  replayBtn.textContent = "Retry";
}