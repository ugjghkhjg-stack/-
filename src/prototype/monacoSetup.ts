import * as monaco from 'monaco-editor';
import { loader } from '@monaco-editor/react';
import editorWorker from 'monaco-editor/editor/editor.worker?worker';
import cssWorker from 'monaco-editor/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/language/html/html.worker?worker';
import jsonWorker from 'monaco-editor/language/json/json.worker?worker';
import tsWorker from 'monaco-editor/language/typescript/ts.worker?worker';

(self as unknown as { MonacoEnvironment: monaco.Environment }).MonacoEnvironment = {
  getWorker(_workerId: string, label: string) {
    if (label === 'json') return new jsonWorker();
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
    if (label === 'typescript' || label === 'javascript') return new tsWorker();
    return new editorWorker();
  },
};

monaco.editor.defineTheme('planora-code', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#0f1c2e',
    'editorGutter.background': '#0f1c2e',
  },
});

// Use the bundled Monaco instead of the CDN loader, so the editor also works offline.
loader.config({ monaco });

// Let the JavaScript mode parse React JSX in App.jsx without red markers.
monaco.typescript.javascriptDefaults.setCompilerOptions({
  jsx: monaco.typescript.JsxEmit.React,
  allowJs: true,
  allowNonTsExtensions: true,
});
monaco.typescript.javascriptDefaults.addExtraLib(
  "declare module 'react' { const React: any; export default React; export function useState<T>(initial: T): [T, (value: T) => void]; }",
  'planora-react-module.d.ts',
);

const HTML_TAGS = [
  'div', 'section', 'header', 'main', 'footer', 'nav', 'article', 'aside', 'figure', 'figcaption',
  'h1', 'h2', 'h3', 'h4', 'p', 'a', 'span', 'strong', 'em', 'small', 'ul', 'ol', 'li',
  'button', 'form', 'label', 'input', 'textarea', 'select', 'option', 'img', 'video', 'audio',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'style', 'script', 'link', 'meta', 'title',
];

const VOID_TAGS = new Set(['input', 'img', 'link', 'meta', 'br', 'hr', 'source', 'track', 'wbr']);

const htmlCompletionProvider: monaco.languages.CompletionItemProvider = {
  triggerCharacters: ['<', ' ', '/'],
  provideCompletionItems(model, position) {
    const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
    const closing = /<\/([a-zA-Z][\w-]*)?$/.exec(before);
    const opening = closing ? null : /<([a-zA-Z][\w-]*)?$/.exec(before);
    const match = closing ?? opening;
    if (!match) return { suggestions: [] };

    const typed = match[1] ?? '';
    // Replace only the typed tag name: the leading "<" (or "</") stays in the document.
    const startColumn = position.column - typed.length;
    const range = new monaco.Range(position.lineNumber, startColumn, position.lineNumber, position.column);
    const kind = monaco.languages.CompletionItemKind.Snippet;
    const rule = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;

    const suggestions = HTML_TAGS.filter((tag) => tag.startsWith(typed.toLowerCase())).map((tag) => {
      if (closing) {
        return {
          label: `</${tag}>`,
          filterText: tag,
          kind,
          insertText: `${tag}>`,
          detail: 'إغلاق الوسم',
          range,
          sortText: `0${tag}`,
        };
      }
      return {
        label: `<${tag}>`,
        filterText: tag,
        kind,
        insertText: VOID_TAGS.has(tag) ? `${tag} />` : `${tag}>$0</${tag}>`,
        insertTextRules: rule,
        detail: 'HTML · بيتقفل تلقائيًا',
        range,
        sortText: `0${tag}`,
        preselect: true,
      };
    });

    return { suggestions };
  },
};

let completionsStarted = false;
let completionsRegistered = false;

/* Called from the editor's onMount hook. Monaco drops completion providers that
   are registered before the HTML language finishes loading, so wait for it —
   onLanguage fires at that moment; the timer covers an already-loaded language. */
export function setupHtmlCompletions(): void {
  if (completionsStarted) return;
  completionsStarted = true;

  const register = () => {
    if (completionsRegistered) return;
    completionsRegistered = true;
    monaco.languages.registerCompletionItemProvider('html', htmlCompletionProvider);
  };

  monaco.languages.onLanguage('html', register);
  window.setTimeout(register, 1000);
}
