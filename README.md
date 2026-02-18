# Terminus - Modern Terminal Learning Game

A modernized version of the MIT educational terminal game that teaches Linux commands through an interactive fantasy adventure. Now with full multilingual support (English/Spanish).

## About

Terminus is a text-based adventure game disguised as a Linux terminal emulator. Players navigate a fantasy world, interact with objects, and solve puzzles using real Linux commands like `cd`, `ls`, `less`, `mv`, `cp`, `rm`, `grep`, and more.

## Features

- **Modern Web Technologies**: Built with vanilla ES6+ JavaScript, no frameworks required
- **Multilingual Support**: Full internationalization with English and Spanish translations
- **Terminal Emulator**: Realistic terminal experience with command history and tab completion
- **Save System**: Progress automatically saved to localStorage
- **Responsive Design**: Works on desktop and mobile devices
- **Accessible**: ARIA labels and keyboard navigation support

## Quick Start

### Prerequisites

- Any modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3 (for local server) or any static file server

### Running Locally

1. **Navigate to the project directory:**
   ```bash
   cd terminus-modern
   ```

2. **Start a local server:**
   
   Using Python 3:
   ```bash
   python3 -m http.server 8080
   ```
   
   Using Python 2:
   ```bash
   python -m SimpleHTTPServer 8080
   ```
   
   Using Node.js (http-server):
   ```bash
   npx http-server -p 8080
   ```

3. **Open your browser:**
   Navigate to `http://localhost:8080`

## How to Play

### Basic Commands

| Command | Description | Example |
|---------|-------------|---------|
| `help` | Show available commands | `help` |
| `cd` | Change directory/location | `cd WesternForest` |
| `ls` | List surroundings | `ls` |
| `pwd` | Print working directory | `pwd` |
| `less` | Examine an item | `less WelcomeLetter` |
| `man` | Read manual pages | `man cd` |

### Advanced Commands

| Command | Description | Example |
|---------|-------------|---------|
| `mv` | Move item | `mv Boulder Cave` |
| `cp` | Copy item | `cp Key KeyBackup` |
| `rm` | Remove item | `rm OldFile` |
| `touch` | Create item | `touch NewFile` |
| `grep` | Search text | `grep "magic" Sign` |
| `sudo` | Execute as superuser | `sudo rm ProtectedFile` |

### Tips

- Use **Tab** for auto-completion of commands, locations, and items
- Use **Up/Down arrows** to navigate command history
- Use **Ctrl+L** to clear the terminal
- Names with spaces work without quotes: `cd Bosque del Oeste`

## Language Switching

Click the language selector in the top-right corner to switch between:
- **English** - Original gameplay experience
- **Español** - Full Spanish translation

Your language preference is automatically saved.

## Project Structure

```
terminus-modern/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # Modern CSS with variables
├── js/
│   ├── main.js             # Entry point
│   ├── i18n.js             # Internationalization system
│   ├── game/
│   │   ├── Game.js         # Main game controller
│   │   ├── GameState.js    # Save/load system
│   │   ├── Terminal.js     # Terminal emulator
│   │   └── CommandParser.js # Command parsing
│   ├── entities/
│   │   ├── Room.js         # Location class
│   │   └── Item.js         # Item class
│   └── data/
│       └── gameData.js     # Game world data
└── locales/
    ├── en.json             # English translations
    └── es.json             # Spanish translations
```

## Adding New Languages

1. Create a new JSON file in `locales/` (e.g., `fr.json` for French)
2. Copy the structure from `en.json` and translate all values
3. Add the language option to the selector in `index.html`
4. The game will automatically load the new language

## Browser Compatibility

- Chrome/Edge 80+
- Firefox 75+
- Safari 13+
- Opera 67+

## Credits

- Original game by [mprat](https://github.com/mprat/Terminus) at MIT
- Modernized version with multilingual support

## License

This project maintains the same license as the original Terminus game.
