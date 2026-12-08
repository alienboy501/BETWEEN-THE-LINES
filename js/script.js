const content = window.BETWEEN_THE_LINES_CONTENT || {};

function findContentValue(path) {
  return path.split(".").reduce((value, part) => value?.[part], content);
}

function getContentText(path, fallback, variables = {}) {
  const configuredValue = findContentValue(path);
  const template = typeof configuredValue === "string" && configuredValue.trim()
    ? configuredValue
    : fallback || `[Add ${path} in js/content.js]`;

  return template.replace(/\{([^{}]+)\}/g, (token, key) => {
    if (Object.prototype.hasOwnProperty.call(variables, key)) {
      return String(variables[key]);
    }

    const value = findContentValue(key);
    if (typeof value === "string" && value.trim()) return value;
    if (key === "recipientName") return "[Add recipient's name]";
    if (key === "creatorName") return "[Add creator's name]";
    return `[Add ${key} in js/content.js]`;
  });
}

for (const element of document.querySelectorAll("[data-content-key]")) {
  const configuredValue = findContentValue(element.dataset.contentKey);
  if (element.hasAttribute("data-content-optional")) {
    const hasContent = typeof configuredValue === "string" && configuredValue.trim();
    element.hidden = !hasContent;
    if (!hasContent) continue;
  }

  element.textContent = getContentText(
    element.dataset.contentKey,
    element.dataset.contentFallback,
  );
}

for (const element of document.querySelectorAll("[data-content-aria-label]")) {
  const fallback = element.getAttribute("aria-label") || "[Add an accessible label in js/content.js]";
  element.setAttribute(
    "aria-label",
    getContentText(
      element.dataset.contentAriaLabel,
      element.dataset.contentAriaLabelFallback || fallback,
    ),
  );
}

const chapterSequence = [
  {
    id: "little-things",
    number: getContentText("chapters.littleThings.number", "02"),
    title: getContentText("chapters.littleThings.title", "The Little Things"),
  },
  {
    id: "christmas-letter",
    number: getContentText("chapters.christmasLetter.number", "05"),
    title: getContentText("chapters.christmasLetter.title", "The Christmas Letter"),
  },
  {
    id: "signature",
    number: getContentText("chapters.signature.number", "06"),
    title: getContentText("chapters.signature.title", "The Signature"),
  },
];

const opening = document.querySelector("#opening");
const masthead = document.querySelector(".masthead");
const hero = document.querySelector(".hero");
const footnote = document.querySelector(".footnote");
const arrivalNote = document.querySelector(".arrival-note");
const enterButton = document.querySelector(".enter-button");
const arrivalStatus = document.querySelector("#arrival-status");
const littleThings = document.querySelector("#little-things");
const christmasLetter = document.querySelector("#christmas-letter");
const signatureScene = document.querySelector("#signature");
const chapterNumber = document.querySelector("#chapter-number");
const chapterName = document.querySelector("#chapter-name");
const letterChapterNumber = document.querySelector("#letter-chapter-number");
const letterChapterName = document.querySelector("#letter-chapter-name");
const signatureChapterNumber = document.querySelector("#signature-chapter-number");
const signatureChapterName = document.querySelector("#signature-chapter-name");
const chapterTitle = document.querySelector("#chapter-title");
const roomScene = document.querySelector(".room-scene");
const objectReveal = document.querySelector("#object-reveal");
const revealObject = document.querySelector("#reveal-object");
const revealTitle = document.querySelector("#reveal-title");
const revealDescription = document.querySelector("#reveal-description");
const revealMessage = document.querySelector("#reveal-message");
const revealReturnButton = document.querySelector(".object-reveal__return");
const letterJourney = document.querySelector("#letter-journey");
const letterInvitation = document.querySelector(".letter-invitation");
const sealedEnvelope = document.querySelector(".sealed-envelope");
const letterPaper = document.querySelector("#christmas-letter-paper");
const letterContinue = document.querySelector(".letter-continue");
const letterReturn = document.querySelector(".letter-return");
const signatureIntro = document.querySelector(".signature-intro");
const signatureCredit = document.querySelector(".signature-credit");
const signatureAppreciation = document.querySelector(".signature-appreciation");
const signatureClosing = document.querySelector(".signature-closing");
const signatureEndcap = document.querySelector(".signature-endcap");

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
  arrivalStatus.textContent = getContentText(
    "ui.status.enteringChapter",
    "Entering chapter {number}: {title}.",
    { number: chapter.number, title: chapter.title },
  );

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
      arrivalStatus.textContent = getContentText(
        "ui.status.chapter",
        "Chapter {number}: {title}.",
        { number: chapter.number, title: chapter.title },
      );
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
  button.setAttribute(
    "aria-label",
    getContentText("interactiveObjects.envelope.openedLabel", "The Christmas letter is open"),
  );
  littleThings.inert = true;
  christmasLetter.inert = true;
  resetLetter();
  letterChapterNumber.textContent = chapter.number;
  letterChapterName.textContent = chapter.title;
  christmasLetter.hidden = false;
  arrivalStatus.textContent = getContentText(
    "ui.status.enteringChapter",
    "Entering chapter {number}: {title}.",
    { number: chapter.number, title: chapter.title },
  );

  window.requestAnimationFrame(() => {
    opening.classList.add("is-letter-active");
    const transitionDuration = prefersReducedMotion() ? 0 : 900;

    window.setTimeout(() => {
      storyState.currentChapter = chapter.id;
      storyState.isTransitioning = false;
      christmasLetter.inert = false;
      window.requestAnimationFrame(() => {
        sealedEnvelope.focus({ preventScroll: true });
        arrivalStatus.textContent = getContentText(
          "ui.status.chapter",
          "Chapter {number}: {title}.",
          { number: chapter.number, title: chapter.title },
        );
      });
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
  letterContinue.disabled = true;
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
  arrivalStatus.textContent = getContentText(
    "ui.status.waxOpening",
    "The wax seal is opening.",
  );

  const openingDuration = prefersReducedMotion() ? 0 : 680;

  window.setTimeout(() => {
    letterPaper.hidden = false;
    letterJourney.classList.add("is-open");
    letterInvitation.inert = true;
    letterInvitation.setAttribute("aria-hidden", "true");
    letterContinue.disabled = false;
    storyState.isOpeningLetter = false;
    window.requestAnimationFrame(() => {
      letterPaper.focus({ preventScroll: true });
      arrivalStatus.textContent = getContentText(
        "ui.status.letterOpen",
        "The letter is open. Bracketed lines are placeholders for your words.",
      );
    });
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
  arrivalStatus.textContent = getContentText(
    "ui.status.returningToRoom",
    "Returning to The Little Things.",
  );

  const transitionDuration = prefersReducedMotion() ? 0 : 900;

  window.setTimeout(() => {
    opening.classList.remove("is-letter-active", "is-letter-leaving");
    christmasLetter.hidden = true;
    christmasLetter.inert = false;
    littleThings.inert = false;
    resetLetter();
    storyState.currentChapter = "little-things";
    storyState.isTransitioning = false;

    const returnTarget = roomEnvelopeToReturnTo;
    if (returnTarget) {
      returnTarget.setAttribute("aria-expanded", "false");
      returnTarget.setAttribute(
        "aria-label",
        getContentText("interactiveObjects.envelope.accessibleLabel", "Read the Christmas letter"),
      );
    }
    roomEnvelopeToReturnTo = null;
    window.requestAnimationFrame(() => {
      returnTarget?.focus({ preventScroll: true });
      arrivalStatus.textContent = getContentText(
        "ui.status.roomRestored",
        "Back in The Little Things.",
      );
    });
  }, transitionDuration);
}

function wait(duration) {
  return new Promise((resolve) => window.setTimeout(resolve, duration));
}

function revealSignatureStage(element, status) {
  element.setAttribute("aria-hidden", "false");
  element.classList.add("is-visible");
  arrivalStatus.textContent = status;
}

async function transitionToSignature() {
  if (
    storyState.isTransitioning
    || storyState.isOpeningLetter
    || storyState.currentChapter !== "christmas-letter"
    || !letterJourney.classList.contains("is-open")
  ) {
    return;
  }

  const chapter = chapterSequence.find((item) => item.id === "signature");
  if (!chapter) return;

  storyState.isTransitioning = true;
  letterContinue.disabled = true;
  letterReturn.disabled = true;
  christmasLetter.inert = true;
  signatureChapterNumber.textContent = chapter.number;
  signatureChapterName.textContent = chapter.title;
  opening.classList.add("is-signature-transitioning");
  arrivalStatus.textContent = getContentText(
    "ui.status.signatureBeginning",
    "The room grows quiet.",
  );

  await wait(prefersReducedMotion() ? 0 : 1250);

  christmasLetter.hidden = true;
  signatureScene.hidden = false;
  await new Promise((resolve) => window.requestAnimationFrame(resolve));
  opening.classList.remove("is-letter-active", "is-signature-transitioning");
  opening.classList.add("is-signature-active");
  storyState.currentChapter = chapter.id;

  await wait(prefersReducedMotion() ? 0 : 650);
  signatureIntro.setAttribute("aria-hidden", "false");
  signatureIntro.classList.add("is-visible");
  signatureScene.inert = false;
  signatureIntro.focus({ preventScroll: true });
  arrivalStatus.textContent = getContentText(
    "chapters.signature.introductorySentence",
    "[Add an introductory sentence in js/content.js]",
  );

  await wait(prefersReducedMotion() ? 0 : 1900);
  revealSignatureStage(
    signatureCredit,
    getContentText(
      "ui.status.creatorReveal",
      "A story created by {creatorName}.",
    ),
  );

  await wait(prefersReducedMotion() ? 0 : 1100);
  revealSignatureStage(
    signatureAppreciation,
    getContentText(
      "chapters.signature.appreciationMessage",
      "[Add a final appreciation message in js/content.js]",
    ),
  );

  await wait(prefersReducedMotion() ? 0 : 1100);
  revealSignatureStage(
    signatureClosing,
    getContentText(
      "chapters.signature.closingSignature",
      "[Add a closing signature in js/content.js]",
    ),
  );

  await wait(prefersReducedMotion() ? 0 : 1150);
  revealSignatureStage(
    signatureEndcap,
    getContentText(
      "ui.status.ending",
      "{endLabel}. Between the Lines — Christmas {year}.",
      {
        endLabel: getContentText("chapters.signature.endLabel", "The End"),
        year: getContentText("site.year", "2026"),
      },
    ),
  );
  storyState.isTransitioning = false;
}

function openObject(objectId, button) {
  if (objectReveal.open || isClosingReveal) return;

  const contentKey = objectId === "music-box" ? "musicBox" : objectId;
  const fallbackLabel = objectId === "music-box" ? "Music box" : "object";
  const label = getContentText(
    `interactiveObjects.${contentKey}.label`,
    fallbackLabel,
  );
  const revealLabel = getContentText(
    `interactiveObjects.${contentKey}.revealLabel`,
    label,
  );

  objectToReturnTo = button;
  button.setAttribute("aria-expanded", "true");
  button.setAttribute(
    "aria-label",
    getContentText("ui.closeReveal", "Close {label} reveal", { label }),
  );
  revealObject.textContent = revealLabel;
  revealTitle.textContent = getContentText(
    `interactiveObjects.${contentKey}.title`,
    `[Add a title for ${label} in js/content.js]`,
  );
  revealDescription.textContent = getContentText(
    `interactiveObjects.${contentKey}.description`,
    `[Add a description of this interactive object in js/content.js]`,
  );
  revealMessage.textContent = getContentText(
    `hiddenMessages.${contentKey}`,
    `[Add a hidden message for ${label} in js/content.js]`,
  );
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
letterContinue.addEventListener("click", transitionToSignature);
letterReturn.addEventListener("click", returnToLittleThings);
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
  const contentKey = returnTarget.dataset.object === "music-box"
    ? "musicBox"
    : returnTarget.dataset.object;
  returnTarget.setAttribute(
    "aria-label",
    getContentText(
      `interactiveObjects.${contentKey}.accessibleLabel`,
      "Open the music box",
    ),
  );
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
