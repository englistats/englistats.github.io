import { parseSummary } from "../src/summary";
import { explainText, findFunction } from "./explainText";
import "./numbers";

const tool = document.querySelector<HTMLElement>(".tool")!;
const form = document.querySelector<HTMLFormElement>("form")!;
const functionBox = document.querySelector<HTMLInputElement>("#function")!;
const resultBox = document.querySelector<HTMLTextAreaElement>("#result")!;
const problem = document.querySelector<HTMLElement>("#problem")!;
const results = document.querySelector<HTMLElement>("#results")!;

/**
 * Opens or closes the results to match the address. Opening them adds #results
 * to it, so the browser's Back button returns to the boxes.
 */
function updateView(): void {
    const hasResults = results.innerHTML !== "";
    tool.classList.toggle("open", hasResults && location.hash === "#results");
}

/** Follows the browser's Back and Forward buttons. */
function followAddress(): void {
    updateView();
    // The browser can't scroll to results that were still closed when the address changed.
    if (location.hash === "#results") results.scrollIntoView();
}

/** Fills in the function from the result, so nobody has to type what R already printed. */
function fillFunction(): void {
    const found = findFunction(resultBox.value);
    if (found !== null) functionBox.value = found;
}

/** Explains what is in the boxes, or says what is wrong with them. */
function explain(): void {
    const { html, problemIn } = explainText(functionBox.value, resultBox.value);

    // Text that can't be read keeps the reader at the boxes, with the reason under them.
    if (problemIn !== null) {
        problem.innerHTML = html;
        results.innerHTML = "";
        updateView();
        (problemIn === "function" ? functionBox : resultBox).focus();
        return;
    }

    problem.innerHTML = "";
    results.innerHTML = html;
    tool.classList.add("open");
    resultBox.scrollTo(0, 0);
    // An unchanged address wouldn't scroll, so scroll here as well.
    location.hash = "results";
    results.scrollIntoView();
    results.focus({ preventScroll: true });
}

resultBox.addEventListener("input", fillFunction);

// A whole result pasted into the first box belongs in the second.
functionBox.addEventListener("paste", (event) => {
    const text = event.clipboardData?.getData("text") ?? "";
    if (parseSummary(text) === null) return;
    event.preventDefault();
    resultBox.value = text;
    fillFunction();
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    explain();
});

window.addEventListener("hashchange", followAddress);
