/**
 * Main Game Controller
 * Coordinates all game systems
 */

import { Terminal } from './Terminal.js';
import { CommandParser } from './CommandParser.js';
import { gameState } from './GameState.js';
import { initializeGameWorld } from '../data/gameData.js';
import { i18n } from '../i18n.js';

export class Game {
    constructor(terminalOutput, terminalInput) {
        this.terminal = new Terminal(terminalOutput, terminalInput);
        this.parser = new CommandParser();
        this.world = null;
        this.currentRoom = null;
        this.isRunning = false;

        this.setupTerminal();
        this.registerCommands();
    }

    /**
     * Initialize the game
     */
    async init() {
        // Initialize i18n
        await i18n.init();

        // Load or create game world
        this.world = initializeGameWorld(i18n);
        
        // Load saved state
        gameState.init();
        
        // Set current room
        const savedRoom = gameState.getCurrentRoom();
        this.currentRoom = this.world.rooms.get(savedRoom) || this.world.rooms.get('home');

        // Update UI
        this.updateLocationDisplay();
        
        // Show welcome message
        this.terminal.print(i18n.t('welcome'));
        this.terminal.newline();
        this.showRoomDescription();

        this.isRunning = true;
    }

    /**
     * Setup terminal command handler
     */
    setupTerminal() {
        this.terminal.setCommandHandler({
            execute: (command) => this.handleCommand(command),
            getCompletions: (parts) => this.getCompletions(parts)
        });
    }

    /**
     * Register all game commands
     */
    registerCommands() {
        // Navigation
        this.parser.register('cd', (...args) => this.cmdCd(args.join(' ')), {
            args: 0,
            allowExtra: true,
            description: 'commands.cd.description',
            usage: 'commands.cd.usage'
        });

        // Listing
        this.parser.register('ls', () => this.cmdLs(), {
            args: 0,
            description: 'commands.ls.description',
            usage: 'commands.ls.usage'
        });

        // Current location
        this.parser.register('pwd', () => this.cmdPwd(), {
            args: 0,
            description: 'commands.pwd.description',
            usage: 'commands.pwd.usage'
        });

        // Examine item
        this.parser.register('less', (...args) => this.cmdLess(args.join(' ')), {
            args: 1,
            allowExtra: true,
            description: 'commands.less.description',
            usage: 'commands.less.usage'
        });

        // Manual
        this.parser.register('man', (command) => this.cmdMan(command), {
            args: 0,
            optionalArgs: 1,
            description: 'commands.man.description',
            usage: 'commands.man.usage'
        });

        // Help
        this.parser.register('help', (command) => this.cmdHelp(command), {
            args: 0,
            optionalArgs: 1,
            description: 'commands.help.description',
            usage: 'commands.help.usage'
        });

        // Move item
        this.parser.register('mv', (...args) => {
            // Try to find destination among available rooms
            const fullCommand = args.join(' ');
            const rooms = this.currentRoom.getVisibleChildren();
            let destination = null;
            let item = null;
            
            // Find the longest matching room name
            for (const room of rooms) {
                if (fullCommand.endsWith(room.name)) {
                    if (!destination || room.name.length > destination.length) {
                        destination = room.name;
                        item = fullCommand.substring(0, fullCommand.length - room.name.length).trim();
                    }
                }
            }
            
            // If no room found, fall back to last word as destination
            if (!destination) {
                destination = args[args.length - 1];
                item = args.slice(0, -1).join(' ');
            }
            
            return this.cmdMv(item, destination);
        }, {
            args: 2,
            allowExtra: true,
            description: 'commands.mv.description',
            usage: 'commands.mv.usage'
        });

        // Copy item
        this.parser.register('cp', (...args) => {
            const fullCommand = args.join(' ');
            const newName = args[args.length - 1];
            const item = args.slice(0, -1).join(' ');
            return this.cmdCp(item, newName);
        }, {
            args: 2,
            allowExtra: true,
            description: 'commands.cp.description',
            usage: 'commands.cp.usage'
        });

        // Remove item
        this.parser.register('rm', (...args) => this.cmdRm(args.join(' ')), {
            args: 1,
            allowExtra: true,
            description: 'commands.rm.description',
            usage: 'commands.rm.usage'
        });

        // Create item
        this.parser.register('touch', (name) => this.cmdTouch(name), {
            args: 1,
            description: 'commands.touch.description',
            usage: 'commands.touch.usage'
        });

        // Search
        this.parser.register('grep', (...args) => {
            const item = args[args.length - 1];
            const pattern = args.slice(0, -1).join(' ');
            return this.cmdGrep(pattern, item);
        }, {
            args: 2,
            allowExtra: true,
            description: 'commands.grep.description',
            usage: 'commands.grep.usage'
        });

        // Sudo
        this.parser.register('sudo', (command, ...args) => this.cmdSudo(command, args), {
            args: 1,
            allowExtra: true,
            description: 'commands.sudo.description',
            usage: 'commands.sudo.usage'
        });

        // Exit
        this.parser.register('exit', () => this.cmdExit(), {
            args: 0,
            description: 'commands.exit.description',
            usage: 'commands.exit.usage'
        });

        // Aliases
        this.parser.alias('dir', 'ls');
        this.parser.alias('cat', 'less');
        this.parser.alias('del', 'rm');
        this.parser.alias('move', 'mv');
        this.parser.alias('copy', 'cp');
        this.parser.alias('quit', 'exit');
    }

    /**
     * Handle a command from the terminal
     */
    async handleCommand(command) {
        if (!this.isRunning) return;

        // Add to game history
        gameState.addToHistory(command);

        // Parse and execute
        const result = await this.parser.parseAndExecute(command);

        if (result.error) {
            if (result.error === 'unknown') {
                this.terminal.print(i18n.t('errors.commandNotFound', { command: result.command }), 'error');
            } else if (result.message) {
                // Translate usage messages that contain translation keys
                let message = result.message;
                if (message.includes('commands.')) {
                    message = message.replace(/commands\.\w+\.usage/g, (match) => i18n.t(match));
                }
                this.terminal.print(message, 'error');
            }
        } else if (result.result) {
            if (typeof result.result === 'string') {
                this.terminal.print(result.result);
            } else if (Array.isArray(result.result)) {
                this.terminal.print(result.result);
            }
        }

        this.terminal.newline();
    }

    /**
     * Get tab completions
     */
    getCompletions(parts) {
        if (parts.length <= 1) {
            // Complete command names
            return this.parser.getCompletions(parts);
        }

        const command = parts[0].toLowerCase();
        const partial = parts[parts.length - 1] || '';

        // Complete based on command context
        switch (command) {
            case 'cd':
                return this.getRoomCompletions(partial);
            case 'less':
            case 'rm':
            case 'mv':
            case 'cp':
                return this.getItemCompletions(partial);
            case 'man':
                return this.getCommandCompletions(partial);
            default:
                return [];
        }
    }

    /**
     * Get room name completions
     */
    getRoomCompletions(partial) {
        const rooms = this.currentRoom.getVisibleChildren();
        const names = rooms.map(r => r.name);
        if (this.currentRoom.parent) {
            names.push('..');
        }
        return names.filter(name => 
            name.toLowerCase().startsWith(partial.toLowerCase())
        );
    }

    /**
     * Get item name completions
     */
    getItemCompletions(partial) {
        const items = this.currentRoom.getVisibleItems();
        const names = items.map(i => i.name);
        return names.filter(name => 
            name.toLowerCase().startsWith(partial.toLowerCase())
        );
    }

    /**
     * Get command name completions for man
     */
    getCommandCompletions(partial) {
        const commands = this.parser.getCommands();
        return commands
            .map(c => c.name)
            .filter(name => name.toLowerCase().startsWith(partial.toLowerCase()));
    }

    // ===== Command Implementations =====

    cmdCd(target) {
        if (!target || target === '.') {
            return this.currentRoom.getPath();
        }

        if (target === '..') {
            if (this.currentRoom.parent) {
                this.currentRoom = this.currentRoom.parent;
                gameState.setCurrentRoom(this.currentRoom.id);
                this.updateLocationDisplay();
                return this.showRoomDescription();
            }
            return i18n.t('errors.invalidPath', { path: target });
        }

        const room = this.currentRoom.getChild(target);
        if (room) {
            if (room.locked) {
                // Special message for cave blocked by boulder
                if (room.id === 'cave') {
                    return i18n.getCurrentLanguage() === 'es'
                        ? 'No puedes pasar: una roca masiva bloquea la entrada a la cueva.'
                        : 'You cannot pass: a massive boulder blocks the cave entrance.';
                }
                return i18n.t('errors.permissionDenied', { action: `enter ${target}` });
            }
            this.currentRoom = room;
            gameState.setCurrentRoom(this.currentRoom.id);
            this.updateLocationDisplay();
            return this.showRoomDescription();
        }

        return i18n.t('errors.roomNotFound', { room: target });
    }

    cmdLs() {
        const lines = [];
        
        // Show child rooms (directories)
        const rooms = this.currentRoom.getVisibleChildren();
        if (rooms.length > 0) {
            lines.push(i18n.t('currentLocation'));
            rooms.forEach(room => {
                lines.push(`  ${room.name}/`);
            });
        }

        // Show items (files)
        const items = this.currentRoom.getVisibleItems();
        if (items.length > 0) {
            if (lines.length > 0) lines.push('');
            lines.push('Items:');
            items.forEach(item => {
                lines.push(`  ${item.name}`);
            });
        }

        if (lines.length === 0) {
            lines.push('(empty)');
        }

        return lines;
    }

    cmdPwd() {
        return this.currentRoom.getPath();
    }

    cmdLess(itemName) {
        const item = this.currentRoom.getItem(itemName);
        if (item) {
            return item.getDescription();
        }
        return i18n.t('errors.itemNotFound', { item: itemName });
    }

    cmdMan(command) {
        if (!command) {
            // Show all commands
            const lines = ['Available commands:'];
            const commands = this.parser.getCommands();
            commands.forEach(cmd => {
                lines.push(`  ${cmd.name} - ${i18n.t(cmd.description)}`);
            });
            lines.push('');
            lines.push("Type 'man <command>' for more information.");
            return lines;
        }

        const help = this.parser.getHelp(command);
        if (help) {
            return [
                `NAME`,
                `  ${help.name} - ${i18n.t(help.description)}`,
                ``,
                `USAGE`,
                `  ${i18n.t(help.usage)}`
            ];
        }
        return i18n.t('errors.noManual', { command });
    }

    cmdHelp(command) {
        return this.cmdMan(command);
    }

    cmdMv(itemName, destination) {
        const item = this.currentRoom.getItem(itemName);
        if (!item) {
            return i18n.t('errors.itemNotFound', { item: itemName });
        }

        // SPECIAL CASE: Moving boulder unlocks the cave
        if (item.id === 'boulder') {
            const cave = this.world.rooms.get('cave');
            if (cave) {
                cave.unlock();
                item.visible = false;
                gameState.setFlag('boulderMoved');
                return this.world.story.caveUnlocked;
            }
        }

        // Regular move to another room
        const destRoom = this.currentRoom.getChild(destination);
        if (destRoom) {
            this.currentRoom.removeItem(item.id);
            destRoom.addItem(item);
            return `Moved ${itemName} to ${destination}`;
        }

        return i18n.t('errors.roomNotFound', { room: destination });
    }

    cmdCp(itemName, newName) {
        const item = this.currentRoom.getItem(itemName);
        if (!item) {
            return i18n.t('errors.itemNotFound', { item: itemName });
        }

        const result = item.onCopy(newName);
        if (result.success) {
            this.currentRoom.addItem(result.newItem);
            return `Copied ${itemName} to ${newName}`;
        }
        return 'Copy failed';
    }

    cmdRm(itemName) {
        const item = this.currentRoom.getItem(itemName);
        if (!item) {
            return i18n.t('errors.itemNotFound', { item: itemName });
        }

        // Special handling for chest
        if (item.metadata.locked && !gameState.hasInInventory('key')) {
            return i18n.t('errors.chestLocked');
        }

        // If chest is opened/removed, reveal the key
        if (item.id === 'chest') {
            const key = this.world.items.get('key');
            if (key) {
                key.visible = true;
                gameState.addToInventory(key);
            }
        }

        this.currentRoom.removeItem(item.id);
        return `Removed ${itemName}`;
    }

    async cmdTouch(name) {
        const { Item } = await import('../entities/Item.js');
        const newItem = new Item(
            `custom_${Date.now()}`,
            name,
            `A ${name} created by you.`,
            { validCommands: ['less', 'rm'] }
        );
        this.currentRoom.addItem(newItem);
        return `Created ${name}`;
    }

    cmdGrep(pattern, itemName) {
        const item = this.currentRoom.getItem(itemName);
        if (!item) {
            return i18n.t('errors.itemNotFound', { item: itemName });
        }

        const matches = item.grep(pattern);
        if (matches.length === 0) {
            return `No matches found for '${pattern}'`;
        }
        return matches;
    }

    cmdSudo(command, args) {
        const targetName = [command, ...args].join(' ');
        const item = this.currentRoom.getItem(targetName);
        
        if (!item) {
            return i18n.t('errors.itemNotFound', { item: targetName });
        }
        
        // Special handling for chest script
        if (item.id === 'chest' && item.metadata.isScript) {
            return this.executeChestScript();
        }
        
        // Default: just execute as normal command
        return this.handleCommand(targetName);
    }
    
    executeChestScript() {
        const treasureAscii = `
──────────────────██████────────────────
─────────────────████████─█─────────────
─────────────██████████████─────────────
─────────────█████████████──────────────
──────────────███████████───────────────
───────────────██████████───────────────
────────────────████████────────────────
────────────────▐██████─────────────────
────────────────▐██████─────────────────
──────────────── ▌─────▌────────────────
────────────────███─█████───────────────
────────────████████████████────────────
──────────████████████████████──────────
────────████████████─────███████────────
──────███████████─────────███████───────
─────████████████───██─███████████──────
────██████████████──────────████████────
───████████████████─────█───█████████───
──█████████████████████─██───█████████──
──█████████████████████──██──██████████─
─███████████████████████─██───██████████
████████████████████████──────██████████
███████████████████──────────███████████
─██████████████████───────██████████████
─███████████████████████──█████████████─
──█████████████████████████████████████─
───██████████████████████████████████───
───────██████████████████████████████───
───────██████████████████████████───────
─────────────███████████████────────────
        `;
        
        const ending = i18n.getCurrentLanguage() === 'es' 
            ? [
                '',
                '¡Felicidades! Has completado tu entrenamiento.',
                '',
                'El cofre se abre revelando un tesoro brillante:',
                treasureAscii,
                '',
                'Este tesoro representa el conocimiento que has adquirido',
                'sobre los comandos de terminal. Ahora estás listo',
                'para enfrentar cualquier desafío en el mundo real.',
                '',
                '=== JUEGO COMPLETADO ===',
                '',
                'Escribe "exit" para salir o reinicia para jugar de nuevo.'
            ].join('\n')
            : [
                '',
                'Congratulations! You have completed your training.',
                '',
                'The chest opens revealing a brilliant treasure:',
                treasureAscii,
                '',
                'This treasure represents the knowledge you have gained',
                'about terminal commands. You are now ready',
                'to face any challenge in the real world.',
                '',
                '=== GAME COMPLETED ===',
                '',
                'Type "exit" to quit or restart to play again.'
            ].join('\n');
        
        // Mark game as completed
        gameState.setFlag('gameCompleted');
        
        return ending;
    }

    cmdExit() {
        this.isRunning = false;
        gameState.save();
        return i18n.t('goodbye');
    }

    // ===== Helper Methods =====

    showRoomDescription() {
        const lines = [
            `=== ${this.currentRoom.name} ===`,
            this.currentRoom.description
        ];
        return lines;
    }

    updateLocationDisplay() {
        const locationElement = document.getElementById('current-room');
        if (locationElement) {
            locationElement.textContent = this.currentRoom.name;
        }
        
        // Update scene display with room description
        const sceneDisplay = document.getElementById('scene-display');
        if (sceneDisplay) {
            sceneDisplay.innerHTML = `
                <div class="scene-content">
                    <h2 class="scene-title">${this.currentRoom.name}</h2>
                    <p class="scene-description">${this.currentRoom.description}</p>
                </div>
            `;
        }
    }

    reset() {
        // Clear saved state completely
        try {
            localStorage.removeItem('terminus-save');
            localStorage.removeItem('terminus-language');
        } catch (e) {
            console.error('Failed to clear storage:', e);
        }
        
        // Force reload without cache
        window.location.href = window.location.pathname + '?nocache=' + Date.now();
    }
}
