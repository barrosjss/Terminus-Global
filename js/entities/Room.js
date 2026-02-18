/**
 * Room class representing locations in the game
 * Uses tree structure for navigation (like directories)
 */
export class Room {
    constructor(id, name, description, options = {}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.children = new Map(); // Sub-rooms/locations
        this.parent = null;
        this.items = new Map(); // Items in this room
        this.commands = new Set(['cd', 'ls', 'pwd', 'less', 'man', 'help']);
        this.visible = options.visible !== false;
        this.locked = options.locked || false;
        this.unlockCondition = options.unlockCondition || null;
        this.metadata = options.metadata || {};
    }

    /**
     * Add a child room (like a subdirectory)
     */
    addChild(room) {
        this.children.set(room.id, room);
        room.parent = this;
        return this;
    }

    /**
     * Remove a child room
     */
    removeChild(roomId) {
        const room = this.children.get(roomId);
        if (room) {
            room.parent = null;
            this.children.delete(roomId);
        }
        return this;
    }

    /**
     * Add an item to this room
     */
    addItem(item) {
        this.items.set(item.id, item);
        return this;
    }

    /**
     * Remove an item from this room
     */
    removeItem(itemId) {
        return this.items.delete(itemId);
    }

    /**
     * Get an item by name or id
     */
    getItem(identifier) {
        // Try by id first
        if (this.items.has(identifier)) {
            return this.items.get(identifier);
        }
        // Try by name (case insensitive)
        for (const item of this.items.values()) {
            if (item.name.toLowerCase() === identifier.toLowerCase()) {
                return item;
            }
        }
        return null;
    }

    /**
     * Get a child room by name or id
     */
    getChild(identifier) {
        // Try by id first
        if (this.children.has(identifier)) {
            return this.children.get(identifier);
        }
        // Try by name (case insensitive)
        for (const child of this.children.values()) {
            if (child.name.toLowerCase() === identifier.toLowerCase()) {
                return child;
            }
        }
        return null;
    }

    /**
     * Get visible items
     */
    getVisibleItems() {
        return Array.from(this.items.values()).filter(item => item.visible);
    }

    /**
     * Get visible children (rooms)
     */
    getVisibleChildren() {
        return Array.from(this.children.values()).filter(child => child.visible);
    }

    /**
     * Check if a command is available in this room
     */
    hasCommand(command) {
        return this.commands.has(command);
    }

    /**
     * Add a command to this room
     */
    addCommand(command) {
        this.commands.add(command);
        return this;
    }

    /**
     * Remove a command from this room
     */
    removeCommand(command) {
        this.commands.delete(command);
        return this;
    }

    /**
     * Get full path (like pwd)
     */
    getPath() {
        const path = [];
        let current = this;
        while (current) {
            path.unshift(current.name);
            current = current.parent;
        }
        return '/' + path.join('/');
    }

    /**
     * Navigate to parent (cd ..)
     */
    getParent() {
        return this.parent;
    }

    /**
     * Navigate to child (cd <name>)
     */
    navigateTo(childName) {
        const child = this.getChild(childName);
        if (child && !child.locked) {
            return child;
        }
        return null;
    }

    /**
     * Unlock this room
     */
    unlock() {
        this.locked = false;
        return this;
    }

    /**
     * Check if room can be unlocked
     */
    canUnlock(gameState) {
        if (!this.locked || !this.unlockCondition) {
            return true;
        }
        return this.unlockCondition(gameState);
    }

    /**
     * Serialize room for saving
     */
    serialize() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            visible: this.visible,
            locked: this.locked,
            commands: Array.from(this.commands),
            items: Array.from(this.items.values()).map(item => item.serialize()),
            metadata: this.metadata
        };
    }

    /**
     * Create room from serialized data
     */
    static deserialize(data) {
        const room = new Room(data.id, data.name, data.description, {
            visible: data.visible,
            locked: data.locked,
            metadata: data.metadata
        });
        
        data.commands.forEach(cmd => room.addCommand(cmd));
        data.items.forEach(itemData => {
            const item = Item.deserialize(itemData);
            room.addItem(item);
        });
        
        return room;
    }
}

import { Item } from './Item.js';
