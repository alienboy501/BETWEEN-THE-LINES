const chapterSequence = [
  { id: "arrival", number: "01", title: "The Arrival" },
  { id: "little-things", number: "02", title: "The Little Things" },
  { id: "unwritten-pages", number: "03", title: "The Unwritten Pages" },
  { id: "christmas-letter", number: "05", title: "The Christmas Letter" },
];

const objectDetails = [
  {
    id: "music-box",
    label: "the music box",
    kicker: "A line to make your own",
    title: "A tune to keep close",
    message: "[Add a song, sound, or Christmas detail that means something to you both.]",
  },
];

const letterContent = window.BETWEEN_THE_LINES_LETTER;
if (!letterContent) {
  throw new Error("Christmas letter content was not loaded.");
}

for (const field of document.querySelectorAll("[data-letter-field]")) {
  const value = letterContent[field.dataset.letterField];
  if (typeof value !== "string") {
    throw new TypeError(`Missing Christmas letter content: ${field.dataset.letterField}`);
  }
  field.textContent = value;
}

const opening = document.querySelector("#opening");
const masthead = document.querySelector(".masthead");
const hero = document.querySelector(".hero");
const footnote = document.querySelector(".footnote");
const arrivalNote = document.querySelector(".arrival-note");
const enterButton = document.querySelector(".enter-button");
const arrivalStatus = document.querySelector("#arrival-status");
const littleThings = document.querySelector("#little-things");
const christmasLetter = document.querySelector("#christmas-letter");
const chapterNumber = document.querySelector("#chapter-number");
const chapterName = document.querySelector("#chapter-name");
const letterChapterNumber = document.querySelector("#letter-chapter-number");
const letterChapterName = document.querySelector("#letter-chapter-name");
const chapterTitle = document.querySelector("#chapter-title");
const roomScene = document.querySelector(".room-scene");
const objectReveal = document.querySelector("#object-reveal");
const revealObject = document.querySelector("#reveal-object");
const revealTitle = document.querySelector("#reveal-title");
const revealMessage = document.querySelector("#reveal-message");
const revealReturnButton = document.querySelector(".object-reveal__return");
const letterJourney = document.querySelector("#letter-journey");
const letterInvitation = document.querySelector(".letter-invitation");
const sealedEnvelope = document.querySelector(".sealed-envelope");
const letterPaper = document.querySelector("#christmas-letter-paper");
const letterContinue = document.querySelector(".letter-continue");

const storyState = {
  currentChapter: "arrival",
  isTransitioning: false,
  isOpeningLetter: false,
};

let objectToReturnTo = null;
let roomEnvelopeToReturnTo = null;
let isClosingReveal = false;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function transitionToChapter(chapterId) {
  if (storyState.isTransitioning || storyState.currentChapter !== "arrival") return;

  const chapter = chapterSequence.find((item) => item.id === chapterId);
  if (!chapter || chapter.id !== "little-things") return;

  storyState.isTransitioning = true;
  opening.classList.add("is-entering");
  enterButton.disabled = true;
  hero.inert = true;
  masthead.inert = true;
  footnote.inert = true;
  arrivalStatus.textContent = `Entering chapter ${chapter.number}: ${chapter.title}.`;

  const transitionDuration = prefersReducedMotion() ? 0 : 1150;

  window.setTimeout(() => {
    chapterNumber.textContent = chapter.number;
    chapterName.textContent = chapter.title;
    littleThings.hidden = false;
    arrivalNote.setAttribute("aria-hidden", "true");

    window.requestAnimationFrame(() => {
      opening.classList.add("is-chapter-active");
      storyState.currentChapter = chapter.id;
      storyState.isTransitioning = false;
      arrivalStatus.textContent = `Chapter ${chapter.number}: ${chapter.title}.`;
      chapterTitle.focus({ preventScroll: true });
    });
  }, transitionDuration);
}

function transitionToChristmasLetter(button) {
  if (storyState.isTransitioning || storyState.currentChapter !== "little-things") return;

  const chapter = chapterSequence.find((item) => item.id === "christmas-letter");
  if (!chapter) return;

  storyState.isTransitioning = true;
  roomEnvelopeToReturnTo = button;
  button.setAttribute("aria-expanded", "true");
  button.setAttribute("aria-label", "The Christmas letter is open");
  littleThings.inert = true;
  christmasLetter.inert = true;
  resetLetter();
  letterChapterNumber.textContent = chapter.number;
  letterChapterName.textContent = chapter.title;
  christmasLetter.hidden = false;
  arrivalStatus.textContent = `Entering chapter ${chapter.number}: ${chapter.title}.`;

  window.requestAnimationFrame(() => {
    opening.classList.add("is-letter-active");
    const transitionDuration = prefersReducedMotion() ? 0 : 900;

    window.setTimeout(() => {
      storyState.currentChapter = chapter.id;
      storyState.isTransitioning = false;
      christmasLetter.inert = false;
      arrivalStatus.textContent = `Chapter ${chapter.number}: ${chapter.title}.`;
      window.requestAnimationFrame(() => sealedEnvelope.focus({ preventScroll: true }));
    }, transitionDuration);
  });
}

function resetLetter() {
  letterJourney.classList.remove("is-opening", "is-open");
  sealedEnvelope.disabled = false;
  sealedEnvelope.inert = false;
  sealedEnvelope.setAttribute("aria-expanded", "false");
  letterInvitation.hidden = false;
  letterInvitation.inert = false;
  letterInvitation.removeAttribute("aria-hidden");
  letterPaper.hidden = true;
  letterPaper.scrollTop = 0;
  letterContinue.disabled = false;
}

function openSealedLetter() {
  if (
    storyState.currentChapter !== "christmas-letter"
    || storyState.isOpeningLetter
    || letterJourney.classList.contains("is-open")
  ) {
    return;
  }

  storyState.isOpeningLetter = true;
  sealedEnvelope.disabled = true;
  letterContinue.disabled = true;
  letterJourney.classList.add("is-opening");
  arrivalStatus.textContent = "The wax seal is opening.";

  const openingDuration = prefersReducedMotion() ? 0 : 680;

  window.setTimeout(() => {
    letterPaper.hidden = false;
    letterJourney.classList.add("is-open");
    letterInvitation.inert = true;
    letterInvitation.setAttribute("aria-hidden", "true");
    letterContinue.disabled = false;
    storyState.isOpeningLetter = false;
    arrivalStatus.textContent = "The letter is open. Bracketed lines are placeholders for your words.";
    window.requestAnimationFrame(() => letterPaper.focus({ preventScroll: true }));
  }, openingDuration);
}

function returnToLittleThings() {
  if (
    storyState.isTransitioning
    || storyState.isOpeningLetter
    || storyState.currentChapter !== "christmas-letter"
  ) {
    return;
  }

  storyState.isTransitioning = true;
  christmasLetter.inert = true;
  opening.classList.add("is-letter-leaving");
  arrivalStatus.textContent = "Returning to The Little Things.";

  const transitionDuration = prefersReducedMotion() ? 0 : 900;

  window.setTimeout(() => {
    opening.classList.remove("is-letter-active", "is-letter-leaving");
    christmasLetter.hidden = true;
    christmasLetter.inert = false;
    littleThings.inert = false;
    resetLetter();
    storyState.currentChapter = "little-things";
    storyState.isTransitioning = false;
    arrivalStatus.textContent = "Back in The Little Things.";

    if (roomEnvelopeToReturnTo) {
      roomEnvelopeToReturnTo.setAttribute("aria-expanded", "false");
      roomEnvelopeToReturnTo.setAttribute("aria-label", "Read the Christmas letter");
      const returnTarget = roomEnvelopeToReturnTo;
      roomEnvelopeToReturnTo = null;
      window.requestAnimationFrame(() => returnTarget.focus({ preventScroll: true }));
    }
  }, transitionDuration);
}

function openObject(objectId, button) {
  if (objectReveal.open || isClosingReveal) return;

  const detail = objectDetails.find((item) => item.id === objectId);
  if (!detail) return;

  objectToReturnTo = button;
  button.setAttribute("aria-expanded", "true");
  button.setAttribute("aria-label", `Close ${detail.label} reveal`);
  revealObject.textContent = detail.label;
  revealTitle.textContent = detail.title;
  revealMessage.textContent = detail.message;
  objectReveal.showModal();
}

function closeObjectReveal() {
  if (!objectReveal.open) return;

  isClosingReveal = true;
  objectReveal.close();
}

enterButton.addEventListener("click", () => {
  transitionToChapter("little-things");
});

roomScene.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest(".room-object");
  if (!button) return;

  if (button.dataset.object === "envelope") {
    transitionToChristmasLetter(button);
  } else {
    openObject(button.dataset.object, button);
  }
});

sealedEnvelope.addEventListener("click", openSealedLetter);
letterContinue.addEventListener("click", returnToLittleThings);
revealReturnButton.addEventListener("click", closeObjectReveal);
objectReveal.addEventListener("cancel", () => {
  isClosingReveal = true;
});

objectReveal.addEventListener("close", () => {
  const returnTarget = objectToReturnTo;
  objectToReturnTo = null;
  isClosingReveal = false;
  if (!returnTarget) return;

  returnTarget.setAttribute("aria-expanded", "false");
  returnTarget.setAttribute("aria-label", "Open the music box");
  returnTarget.focus({ preventScroll: true });
});

objectReveal.addEventListener("click", (event) => {
  if (event.target === objectReveal) closeObjectReveal();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !objectReveal.open) return;

  event.preventDefault();
  closeObjectReveal();
});
