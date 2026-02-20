# CodeMirror 6 - C++ Editor

A modern web-based C++ code editor built with CodeMirror 6.

## Features

- ✨ Syntax highlighting for C++
- 🎨 One Dark theme
- 📝 Line numbers
- 🔍 Search and replace
- ⌨️ Keyboard shortcuts
- 📦 Basic editor setup with common extensions

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

### Development

Start the development server:
```bash
npm run dev
```

The editor will be available at `http://localhost:5173`

### Build

Build for production:
```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## Project Structure

```
code-mirror/
├── index.html          # Main HTML file
├── main.js             # Editor initialization and configuration
├── package.json        # Project dependencies and scripts
└── README.md          # This file
```

## Customization

### Change Theme

To use a different theme, import it in [main.js](main.js):

```javascript
import { oneDark } from "@codemirror/theme-one-dark";
// or
import { basicLight } from "@codemirror/theme-one-light";
```

### Add More Extensions

You can add more CodeMirror extensions in [main.js](main.js):

```javascript
import { lineNumbers } from "@codemirror/view";
import { autocompletion } from "@codemirror/autocomplete";
```

## Resources

- [CodeMirror 6 Documentation](https://codemirror.net/docs/)
- [CodeMirror 6 Examples](https://codemirror.net/examples/)

## License

MIT
