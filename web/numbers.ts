import { GLOSSARY } from "../src/glossary";

// Shows what a term means when it's pressed, on the first page and in the demo.
// One listener for all the terms, because the buttons are replaced every time.
document.querySelector("#results")!.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button[data-term]");
    if (button === null) return;

    const group = button.closest(".numbers")!;
    for (const other of group.querySelectorAll("button")) other.ariaPressed = `${other === button}`;
    const term = button.dataset.term as keyof typeof GLOSSARY;
    group.querySelector(".meaning")!.textContent = `${term}: ${GLOSSARY[term]}`;
});
