/**
 * Item class representing interactive objects in the game
 */
export class Item {
    constructor(id, name, description, options = {}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.visible = options.visible !== false;
        this.interactable = options.interactable !== false;
        this.validCommands = options.validCommands || ['less'];
        this.metadata = options.metadata || {};
    }

    /**
     * Get item description for 'less' command
     */
    getDescription() {
        return this.description;
    }

    /**
     * Check if a command is valid for this item
     */
    canExecute(command) {
        return this.validCommands.includes(command);
    }

    /**
     * Execute a command on this item
     */
    execute(command, args = []) {
        if (!this.canExecute(command)) {
            return null;
        }

        switch (command) {
            case 'less':
                return this.getDescription();
            case 'rm':
                return this.onRemove();
            case 'mv':
                return this.onMove(args[0]);
            case 'cp':
                return this.onCopy(args[0]);
            default:
                return null;
        }
    }

    /**
     * Called when item is removed
     */
    onRemove() {
        return { success: true, message: `Removed ${this.name}` };
    }

    /**
     * Called when item is moved
     */
    onMove(destination) {
        return { success: true, destination };
    }

    /**
     * Called when item is copied
     */
    onCopy(newName) {
        return { 
            success: true, 
            newItem: new Item(
                `${this.id}_copy`,
                newName || `${this.name}_copy`,
                this.description,
                { ...this.validCommands }
            )
        };
    }

    /**
     * Search within item description
     */
    grep(pattern) {
        const regex = new RegExp(pattern, 'gi');
        const matches = this.description.match(regex);
        if (matches) {
            return this.description.split('\n').filter(line => regex.test(line));
        }
        return [];
    }

    /**
     * Serialize item for saving
     */
    serialize() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            visible: this.visible,
            interactable: this.interactable,
            validCommands: this.validCommands,
            metadata: this.metadata
        };
    }

    /**
     * Create item from serialized data
     */
    static deserialize(data) {
        return new Item(data.id, data.name, data.description, {
            visible: data.visible,
            interactable: data.interactable,
            validCommands: data.validCommands,
            metadata: data.metadata
        });
    }
}
