/**
 * Terminal emulator for the game
 * Handles input/output and command history
 */
export class Terminal {
    constructor(outputElement, inputElement) {
        this.output = outputElement;
        this.input = inputElement;
        this.history = [];
        this.historyIndex = -1;
        this.tempInput = '';
        this.onCommand = null;
        
        this.setupEventListeners();
    }

    /**
     * Setup terminal event listeners
     */
    setupEventListeners() {
        // Handle input
        this.input.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        // Focus input on terminal click
        this.output.parentElement.addEventListener('click', () => {
            this.input.focus();
        });

        // Auto-focus input
        this.input.focus();
    }

    /**
     * Handle keyboard input
     */
    handleKeyDown(e) {
        switch (e.key) {
            case 'Enter':
                e.preventDefault();
                this.executeCommand();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.navigateHistory(-1);
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.navigateHistory(1);
                break;
            case 'Tab':
                e.preventDefault();
                this.handleTabCompletion();
                break;
            case 'l':
                if (e.ctrlKey) {
                    e.preventDefault();
                    this.clear();
                }
                break;
        }
    }

    /**
     * Execute the current command
     */
    executeCommand() {
        const command = this.input.value.trim();
        if (!command) return;

        // Add to history
        this.addToHistory(command);
        this.historyIndex = -1;
        this.tempInput = '';

        // Echo the command
        this.echo(`$ ${command}`, 'command');

        // Clear input
        this.input.value = '';

        // Execute callback
        if (this.onCommand) {
            if (typeof this.onCommand === 'function') {
                this.onCommand(command);
            } else if (this.onCommand.execute) {
                this.onCommand.execute(command);
            }
        }
    }

    /**
     * Navigate command history
     */
    navigateHistory(direction) {
        if (this.history.length === 0) return;

        if (this.historyIndex === -1) {
            this.tempInput = this.input.value;
        }

        this.historyIndex += direction;

        if (this.historyIndex < 0) {
            this.historyIndex = -1;
            this.input.value = this.tempInput;
        } else if (this.historyIndex >= this.history.length) {
            this.historyIndex = this.history.length - 1;
        } else {
            this.input.value = this.history[this.history.length - 1 - this.historyIndex];
        }

        // Move cursor to end
        setTimeout(() => {
            this.input.selectionStart = this.input.selectionEnd = this.input.value.length;
        }, 0);
    }

    /**
     * Handle tab completion
     */
    handleTabCompletion() {
        const input = this.input.value.trim();
        const parts = input.split(' ');
        
        if (this.onCommand && typeof this.onCommand === 'object' && this.onCommand.getCompletions) {
            const completions = this.onCommand.getCompletions(parts);
            if (completions.length === 1) {
                // Single completion - fill it in
                const completed = parts.length === 1 
                    ? completions[0] 
                    : [...parts.slice(0, -1), completions[0]].join(' ');
                this.input.value = completed;
            } else if (completions.length > 1) {
                // Multiple completions - show options
                this.echo(completions.join('  '), 'system');
            }
        }
    }

    /**
     * Add command to history
     */
    addToHistory(command) {
        // Don't add duplicates at the end
        if (this.history.length === 0 || this.history[this.history.length - 1] !== command) {
            this.history.push(command);
            // Limit history size
            if (this.history.length > 100) {
                this.history.shift();
            }
        }
    }

    /**
     * Echo text to terminal
     */
    echo(text, type = 'output') {
        const line = document.createElement('div');
        line.className = `terminal-line ${type}`;
        line.textContent = text;
        this.output.appendChild(line);
        this.scrollToBottom();
    }

    /**
     * Print multiple lines
     */
    print(lines, type = 'output') {
        if (Array.isArray(lines)) {
            lines.forEach(line => this.echo(line, type));
        } else {
            this.echo(lines, type);
        }
    }

    /**
     * Print a blank line
     */
    newline() {
        this.echo('');
    }

    /**
     * Clear the terminal
     */
    clear() {
        this.output.innerHTML = '';
    }

    /**
     * Scroll to bottom
     */
    scrollToBottom() {
        this.output.scrollTop = this.output.scrollHeight;
    }

    /**
     * Focus the input
     */
    focus() {
        this.input.focus();
    }

    /**
     * Set command handler
     */
    setCommandHandler(handler) {
        this.onCommand = handler;
    }

    /**
     * Get command history
     */
    getHistory() {
        return [...this.history];
    }

    /**
     * Type text with animation effect
     */
    async type(text, type = 'output', delay = 20) {
        const line = document.createElement('div');
        line.className = `terminal-line ${type}`;
        this.output.appendChild(line);

        for (let i = 0; i < text.length; i++) {
            line.textContent += text[i];
            this.scrollToBottom();
            await this.sleep(delay);
        }
    }

    /**
     * Sleep helper
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
