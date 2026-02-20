import { EditorView, basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { autocompletion } from "@codemirror/autocomplete";
import { oneDark } from "@codemirror/theme-one-dark";
import { undo, redo } from "@codemirror/commands";
import Toastify from 'toastify-js'
import "toastify-js/src/toastify.css"

// Mock ReactNativeWebView for testing outside React Native
if (!window.ReactNativeWebView || !window.ReactNativeWebView.postMessage) {
    window.ReactNativeWebView = {
        postMessage: function (msg) {
            console.log("ReactNativeWebView.postMessage: " + msg);
        }
    };
}



// CodeMirror code start
const completions = [
    { text: "def", displayText: "def", type: "keyword" },
    { text: "class", displayText: "class", type: "keyword" },
    { text: "import", displayText: "import", type: "keyword" },
    { text: "from", displayText: "from", type: "keyword" },
    { text: "as", displayText: "as", type: "keyword" },
    { text: "if", displayText: "if", type: "keyword" },
    { text: "elif", displayText: "elif", type: "keyword" },
    { text: "else", displayText: "else", type: "keyword" },
    { text: "for", displayText: "for", type: "keyword" },
    { text: "while", displayText: "while", type: "keyword" },
    { text: "break", displayText: "break", type: "keyword" },
    { text: "continue", displayText: "continue", type: "keyword" },
    { text: "return", displayText: "return", type: "keyword" },
    { text: "yield", displayText: "yield", type: "keyword" },
    { text: "try", displayText: "try", type: "keyword" },
    { text: "except", displayText: "except", type: "keyword" },
    { text: "finally", displayText: "finally", type: "keyword" },
    { text: "raise", displayText: "raise", type: "keyword" },
    { text: "with", displayText: "with", type: "keyword" },
    { text: "assert", displayText: "assert", type: "keyword" },
    { text: "pass", displayText: "pass", type: "keyword" },
    { text: "del", displayText: "del", type: "keyword" },
    { text: "lambda", displayText: "lambda", type: "keyword" },
    { text: "global", displayText: "global", type: "keyword" },
    { text: "nonlocal", displayText: "nonlocal", type: "keyword" },
    { text: "None", displayText: "None", type: "constant" },
    { text: "True", displayText: "True", type: "constant" },
    { text: "False", displayText: "False", type: "constant" },
    { text: "print", displayText: "print", type: "function" },
    { text: "len", displayText: "len", type: "function" },
    { text: "range", displayText: "range", type: "function" },
    { text: "list", displayText: "list", type: "function" },
    { text: "dict", displayText: "dict", type: "function" },
    { text: "str", displayText: "str", type: "function" },
    { text: "int", displayText: "int", type: "function" },
    { text: "float", displayText: "float", type: "function" },
    { text: "bool", displayText: "bool", type: "function" },
    { text: "set", displayText: "set", type: "function" },
    { text: "tuple", displayText: "tuple", type: "function" },
    { text: "enumerate", displayText: "enumerate", type: "function" },
    { text: "zip", displayText: "zip", type: "function" },
    { text: "map", displayText: "map", type: "function" },
    { text: "filter", displayText: "filter", type: "function" },
    { text: "sum", displayText: "sum", type: "function" },
    { text: "max", displayText: "max", type: "function" },
    { text: "min", displayText: "min", type: "function" }
];

function pythonCompletions(context) {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) {
        return null;
    }

    return {
        from: word.from,
        options: completions.map(c => ({
            label: c.text,
            type: c.type,
            apply: c.text
        }))
    };
}

let savedCode = localStorage.getItem('code');

const initialCode = savedCode || `def main():\n\tprint("Hello, World!")\n\nif __name__ == "__main__":\n\tmain()`;

// Global editor instance
let editor;

let socket;
const BASE_URL = 'icompilers.com/';
document.addEventListener("DOMContentLoaded", (event) => {

    // Menu actions
    var menuButton = document.getElementById("menuButton");
    var menuContent = document.getElementById("menuContent");

    menuButton.addEventListener("click", function () {
        if (menuContent.style.display === "block") {
            menuContent.style.display = "none";
        } else {
            menuContent.style.display = "block";
        }
    });

    var shellOutput = document.getElementById("shellOutput");
    shellOutput.addEventListener("click", function () {
        document.getElementById("codeInput").focus();
    });

    // Server code start


    try {
        socket = new WebSocket('wss://' + BASE_URL + 'wss');
        socket.onopen = () => {
            Toastify({
                text: "Connected to the server",
                duration: 2000,
                newWindow: true,
                gravity: "bottom", // `top` or `bottom`
                position: "center", // `left`, `center` or `right`
                style: {
                    background: "00b09b",
                    "padding-x": "15px",
                },
            }).showToast();
        };

        socket.onerror = (error) => {
            Toastify({
                text: "Network or server error",
                duration: 2000,
                newWindow: true,
                gravity: "bottom", // `top` or `bottom`
                position: "center", // `left`, `center` or `right`
                style: {
                    background: "#ff0000",
                    "padding-x": "15px"
                },
            }).showToast();
        };

        socket.onclose = (event) => {
            if (event.wasClean) {
                Toastify({
                    text: "WebSocket connection closed",
                    duration: 2000,
                    newWindow: true,
                    gravity: "bottom", // `top` or `bottom`
                    position: "center", // `left`, `center` or `right`
                    style: {
                        background: "00b09b",
                        width: "90%",
                        "max-width": "90%"
                    },
                }).showToast();
            } else {
                Toastify({
                    text: "WebSocket connection closed due to error",
                    duration: 2000,
                    newWindow: true,
                    gravity: "bottom", // `top` or `bottom`
                    position: "center", // `left`, `center` or `right`
                    style: {
                        background: "#ff0000",
                        "padding-x": "15px",
                    },
                }).showToast();
            }
        };

        socket.onmessage = (event) => {
            console.log(event.data);
            let responseData = JSON.parse(event.data);
            if (responseData.closed) {
                responseData.output = responseData.output.replace(/\n/g, '<br>');
                document.getElementById('codeInput').style.display = 'none';
                document.getElementById('codeSuccess').innerHTML = document.getElementById('codeSuccess').innerHTML + '<span>' + responseData.output + '</span>';
            }
            else if (responseData.output) {
                responseData.output = responseData.output.replace(/\n/g, '<br>');
                document.getElementById('codeOutput').innerHTML = document.getElementById('codeOutput').innerHTML + '<span>' + responseData.output + '</span>';
            }
            else if (responseData.error) {
                responseData.error = responseData.error.replace(/\n/g, '<br>');
                document.getElementById('codeInput').style.display = 'none';
                document.getElementById('codeError').innerHTML = document.getElementById('codeError').innerHTML + '<span>' + responseData.error + '</span>';
            };
        }

        window.sendInput = () => {
            document.getElementById('codeOutput').innerHTML = document.getElementById('codeOutput').innerHTML + '<span>' + document.getElementById('codeInput').value + '</span><br>';
            socket.send(JSON.stringify({ input: document.getElementById('codeInput').value, lang: "python" }));
            document.getElementById('codeInput').value = '';
            return false;
        }

    } catch (error) {
        alert(error);
    }
    // Server code end

    // Initialize CodeMirror editor
    editor = new EditorView({
        doc: initialCode,
        extensions: [
            basicSetup,
            python(),
            oneDark,
            autocompletion({
                override: [pythonCompletions]
            }),
            EditorView.updateListener.of((update) => {
                if (update.docChanged) {
                    const code = update.state.doc.toString();
                    localStorage.setItem("code", code);
                }
            })
        ],
        parent: document.getElementById("editor-container")
    });
});

// Helper function to insert text at cursor position
function insertText(text) {
    if (!editor) return;

    const state = editor.state;
    const selection = state.selection.main;

    editor.dispatch({
        changes: { from: selection.from, to: selection.to, insert: text },
        selection: { anchor: selection.from + text.length }
    });

    editor.focus();
}

// Helper function to insert paired characters with cursor in the middle
function insertPair(openChar, closeChar) {
    if (!editor) return;

    const state = editor.state;
    const selection = state.selection.main;
    const text = openChar + closeChar;

    editor.dispatch({
        changes: { from: selection.from, to: selection.to, insert: text },
        selection: { anchor: selection.from + openChar.length }
    });

    editor.focus();
}

// Button click functions
window.buttonTabClick = function () {
    insertText('\t');
};

window.buttonCurlyBracesClick = function () {
    insertPair('{', '}');
};

window.buttonQuoteClick = function () {
    insertPair('"', '"');
};

window.buttonSemicolonClick = function () {
    insertText(';');
};

window.buttonUndoCLick = function () {
    if (!editor) return;
    undo(editor);
    editor.focus();
};

window.buttonAesteriskClick = function () {
    insertText('*');
};

window.buttonRedoClick = function () {
    if (!editor) return;
    redo(editor);
    editor.focus();
};

window.buttonEqualClick = function () {
    insertText('=');
};

window.buttonBackSlashClick = function () {
    insertText('\\');
};

window.buttonAmpersandClick = function () {
    insertText('&');
};

window.buttonCommaClick = function () {
    insertText(',');
};

window.buttonAngleBracketsClick = function () {
    insertPair('<', '>');
};

window.buttonBracesClick = function () {
    insertPair('(', ')');
};

window.buttonSquareBracketsClick = function () {
    insertPair('[', ']');
};

window.formatCode = async function () {
    const formatCodeButton = document.getElementById('formatCodeButton');
    formatCodeButton.innerHTML = 'Formatting...';
    const code = editor.state.doc.toString();
    const responseData = await fetch('https://' + BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ code, lang: "python" })
    }).then(response => response.json())
    editor.dispatch({
        changes: { from: 0, to: editor.state.doc.length, insert: responseData.code }
    });
    formatCodeButton.innerHTML = 'FORMAT CODE';
    menuContent.style.display = "none";
};

window.clearEditor = function () {
    if (!editor) return;

    // Clear the editor content
    editor.dispatch({
        changes: { from: 0, to: editor.state.doc.length, insert: '' },
        selection: { anchor: 0 }
    });

    // Clear localStorage
    localStorage.removeItem('code');

    editor.focus();
    menuContent.style.display = "none";
};

window.submitCode = async () => {
    formatCode();
    window.ReactNativeWebView.postMessage('runButtonClicked');
    const modal = document.getElementById('myModal');
    modal.style.display = 'block';
    document.getElementById('codeSuccess').innerHTML = '';
    document.getElementById('codeOutput').innerHTML = '';
    document.getElementById('codeError').innerHTML = '';
    document.getElementById('codeInput').style.display = 'block';
    window.ReactNativeWebView.postMessage('showResultModal');

    socket.send(JSON.stringify({ code: editor.state.doc.toString(), lang: "python" }));
};

window.closeModal = function () {
    const modal = document.getElementById('myModal');
    window.ReactNativeWebView.postMessage('hideResultModal');
    modal.style.display = 'none';
}