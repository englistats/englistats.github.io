import { defineConfig, runnerImport } from "vite";

/** Fills in the pages with web/fillPage.ts, both when developing and when building. */
async function handler(html: string, { path }: { path: string }): Promise<string> {
    const { module } = await runnerImport<typeof import("./web/fillPage")>("./web/fillPage.ts");
    return module.fillPage(html, path);
}

export default defineConfig({
    appType: "mpa",
    build: {
        rolldownOptions: {
            input: [
                "index.html",
                "demo/index.html",
                "docs/index.html",
                "docs/reference/index.html",
                "glossary/index.html",
                "about/index.html",
            ],
        },
    },
    plugins: [{ name: "fill-page", transformIndexHtml: { order: "pre", handler } }],
});
