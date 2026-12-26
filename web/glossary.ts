const links = [...document.querySelectorAll<HTMLAnchorElement>(".terms a")];

/** Shows the meaning of the term in the address, such as #p-value. */
function showTerm(): void {
    const selected = links.find((link) => link.hash === location.hash);
    if (selected === undefined) return;
    for (const link of links) {
        link.ariaCurrent = link === selected ? "true" : null;
        document.getElementById(link.hash.slice(1))!.classList.toggle("selected", link === selected);
    }
}

for (const link of links) {
    link.addEventListener("click", (event) => {
        // Opening the link in a new tab still works as usual.
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        // The address can be shared, but the Back button still leaves the page.
        history.replaceState(null, "", link.hash);
        showTerm();
    });
}

window.addEventListener("hashchange", showTerm);
showTerm();
