import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import config from "../vite.config";

/** Loads a file by its path from the main folder. */
function read(path: string): string {
    return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("the sitemap lists the address of every page", () => {
    const pages = config.build?.rolldownOptions?.input as string[];
    const addresses = pages.map((page) => read(page).match(/<link rel="canonical" href="(.+?)">/)?.[1]);
    const listed = [...read("public/sitemap.xml").matchAll(/<loc>(.+?)<\/loc>/g)].map((match) => match[1]);
    expect(listed.sort()).toEqual(addresses.sort());
});
