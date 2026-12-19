// script.js only switches classes and CSS variables.
// Every movement lives in style.css.

/* ---------- Show / hide password ---------- */
const passwordInput = document.querySelector("#password");
const passwordToggle = document.querySelector(".password-toggle");

function togglePassword() {
  const isVisible = passwordInput.type === "text";

  passwordInput.type = isVisible ? "password" : "text";
  passwordToggle.setAttribute("aria-pressed", String(!isVisible));
  passwordToggle.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
}

passwordToggle.addEventListener("click", togglePassword);

/* ---------- Helpers ---------- */
// Durations come from the CSS variables, so there is one place to change them
function readDuration(variableName) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variableName);

  return parseFloat(value);
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/* ---------- Sign in: loading → unlocked → back to the start ---------- */
const form = document.querySelector(".login-form");
const formStatus = document.querySelector(".form-status");

let isBusy = false;

async function playUnlock() {
  isBusy = true;
  formStatus.textContent = "Signing in…";
  document.body.classList.add("is-loading");

  await wait(readDuration("--duration-loading"));

  document.body.classList.remove("is-loading");
  document.body.classList.add("is-unlocked");
  formStatus.textContent = "Unlocked! Welcome back.";

  await wait(readDuration("--duration-unlocked"));

  // Removing the class plays every transition in reverse
  document.body.classList.remove("is-unlocked");
  formStatus.textContent = "";
  isBusy = false;
}

/* ---------- Submit ---------- */
function handleSubmit(event) {
  event.preventDefault();
  if (isBusy) return;

  const errors = validateForm();

  if (errors.email || errors.password) {
    formStatus.textContent = errors.email || errors.password;
    shakeLock();
    (errors.email ? emailInput : passwordInput).focus();
    return;
  }

  playUnlock();
}

form.addEventListener("submit", handleSubmit);

/* ---------- Validation ---------- */
const emailInput = document.querySelector("#email");
const MIN_PASSWORD_LENGTH = 6;

function getEmailError() {
  const email = emailInput.value.trim();

  if (!email) return "Please enter your email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";

  return "";
}

function getPasswordError() {
  const password = passwordInput.value;

  if (!password) return "Please enter your password.";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  return "";
}

function showFieldError(input, message) {
  const errorElement = document.getElementById(input.getAttribute("aria-describedby"));

  errorElement.textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

function validateForm() {
  const errors = {
    email: getEmailError(),
    password: getPasswordError(),
  };

  showFieldError(emailInput, errors.email);
  showFieldError(passwordInput, errors.password);

  return errors;
}

/* ---------- Errors clear while typing ---------- */
// Once a field shows an error, re-check it on every keystroke
function revalidateField(event) {
  const input = event.target;
  if (input.getAttribute("aria-invalid") !== "true") return;

  const message = input === emailInput ? getEmailError() : getPasswordError();
  showFieldError(input, message);
}

emailInput.addEventListener("input", revalidateField);
passwordInput.addEventListener("input", revalidateField);

/* ---------- Shake the lock ---------- */
const lock = document.querySelector(".lock");

function shakeLock() {
  // Remove and re-add the class so the shake restarts on every click
  lock.classList.remove("is-shaking");
  void lock.offsetWidth;
  lock.classList.add("is-shaking");
}

function handleLockAnimationEnd(event) {
  if (event.target === lock && event.animationName === "lock-shake") {
    lock.classList.remove("is-shaking");
  }
}

lock.addEventListener("animationend", handleLockAnimationEnd);

/* ---------- Parallax: mouse position → --pointer-x / --pointer-y (-1 … 1) ---------- */
const hero = document.querySelector(".hero");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function handlePointerMove(event) {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;

  const heroBox = hero.getBoundingClientRect();
  const pointerX = ((event.clientX - heroBox.left) / heroBox.width) * 2 - 1;
  const pointerY = ((event.clientY - heroBox.top) / heroBox.height) * 2 - 1;

  hero.style.setProperty("--pointer-x", pointerX.toFixed(3));
  hero.style.setProperty("--pointer-y", pointerY.toFixed(3));
}

function resetPointer() {
  hero.style.setProperty("--pointer-x", 0);
  hero.style.setProperty("--pointer-y", 0);
}

hero.addEventListener("pointermove", handlePointerMove);
hero.addEventListener("pointerleave", resetPointer);

/* ---------- Touch: a tap plays the hover effect for a moment ---------- */
function handleTap(event) {
  if (event.pointerType === "mouse") return;

  const tappedItem = event.target.closest(".lock, .decor");
  if (!tappedItem) return;

  tappedItem.classList.add("is-tapped");
  setTimeout(() => tappedItem.classList.remove("is-tapped"), readDuration("--duration-shine"));
}

hero.addEventListener("pointerdown", handleTap);
