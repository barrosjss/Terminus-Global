/**
 * Command Parser - parses and validates commands
 */
export class CommandParser {
    constructor() {
        this.commands = new Map();
        this.aliases = new Map();
    }

    /**
     * Register a command
     */
    register(name, handler, options = {}) {
        this.commands.set(name, {
            handler,
            args: options.args || 0,
            optionalArgs: options.optionalArgs || 0,
            allowExtra: options.allowExtra || false,
            description: options.description || '',
            usage: options.usage || name
        });
        return this;
    }

    /**
     * Register an alias
     */
    alias(alias, command) {
        this.aliases.set(alias, command);
        return this;
    }

    /**
     * Parse a command string
     */
    parse(input) {
        const trimmed = input.trim();
        if (!trimmed) return null;

        // Split by spaces, respecting quotes
        const parts = this.splitArgs(trimmed);
        const name = parts[0].toLowerCase();
        const args = parts.slice(1);

        // Resolve alias
        const commandName = this.aliases.get(name) || name;
        
        // Get command
        const command = this.commands.get(commandName);
        if (!command) {
            return { error: 'unknown', command: name };
        }

        // Validate arguments
        const minArgs = command.args;
        const maxArgs = command.allowExtra ? Infinity : (command.args + command.optionalArgs);
        
        if (args.length < minArgs) {
            return { 
                error: 'args', 
                command: commandName, 
                message: `Usage: ${command.usage}` 
            };
        }

        if (args.length > maxArgs) {
            return { 
                error: 'args', 
                command: commandName, 
                message: `Too many arguments. Usage: ${command.usage}` 
            };
        }

        return {
            command: commandName,
            args,
            handler: command.handler
        };
    }

    /**
     * Execute a parsed command
     */
    async execute(parsed) {
        if (parsed.error) {
            return { error: parsed.error, message: parsed.message };
        }

        try {
            const result = await parsed.handler(...parsed.args);
            return { success: true, result };
        } catch (error) {
            return { 
                error: 'execution', 
                message: error.message || 'Command execution failed' 
            };
        }
    }

    /**
     * Parse and execute in one step
     */
    async parseAndExecute(input) {
        const parsed = this.parse(input);
        return this.execute(parsed);
    }

    /**
     * Split arguments respecting quotes
     */
    splitArgs(input) {
        const args = [];
        let current = '';
        let inQuotes = false;
        let quoteChar = '';

        for (let i = 0; i < input.length; i++) {
            const char = input[i];

            if (!inQuotes && (char === '"' || char === "'")) {
                inQuotes = true;
                quoteChar = char;
            } else if (inQuotes && char === quoteChar) {
                inQuotes = false;
                quoteChar = '';
            } else if (!inQuotes && /\s/.test(char)) {
                if (current) {
                    args.push(current);
                    current = '';
                }
            } else {
                current += char;
            }
        }

        if (current) {
            args.push(current);
        }

        return args;
    }

    /**
     * Get command suggestions for tab completion
     */
    getCompletions(partial) {
        const input = partial[partial.length - 1] || '';
        const allCommands = [
            ...this.commands.keys(),
            ...this.aliases.keys()
        ];
        
        return allCommands.filter(cmd => 
            cmd.toLowerCase().startsWith(input.toLowerCase())
        );
    }

    /**
     * Get all registered commands
     */
    getCommands() {
        const result = [];
        for (const [name, cmd] of this.commands) {
            result.push({
                name,
                description: cmd.description,
                usage: cmd.usage
            });
        }
        return result;
    }

    /**
     * Get help for a specific command
     */
    getHelp(commandName) {
        const name = this.aliases.get(commandName) || commandName;
        const command = this.commands.get(name);
        
        if (!command) {
            return null;
        }

        return {
            name,
            description: command.description,
            usage: command.usage
        };
    }
}
