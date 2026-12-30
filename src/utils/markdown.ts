import { Marked } from "marked";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";

const markedInstance = new Marked({
    breaks: true,
    renderer: {
        code({ text, lang }) {
            const language = lang && hljs.getLanguage(lang) ? lang : undefined;
            const highlighted = language
                ? hljs.highlight(text, { language }).value
                : hljs.highlightAuto(text).value;
            const langClass = language ? ` language-${language}` : "";
            return `<pre><code class="hljs${langClass}">${highlighted}</code></pre>\n`;
        },
    },
});

export function renderMarkdown(text: string): { __html: string } {
    try {
        const rawMarkup = markedInstance.parse(text) as string;
        return { __html: rawMarkup };
    } catch (e) {
        console.error(e);
        return { __html: text };
    }
}
