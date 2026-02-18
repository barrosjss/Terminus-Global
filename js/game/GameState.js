/**
 * GameState manages the game state and persistence
 * Uses localStorage for saving progress
 */
export class GameState {
    constructor() {
        this.currentRoomId = 'home';
        this.inventory = new Map();
        this.flags = new Set();
        this.history = [];
        this.startTime = Date.now();
        this.playTime = 0;
        this.language = 'en';
    }

    /**
     * Initialize game state from storage or defaults
     */
    init() {
        const saved = this.load();
        if (saved) {
            this.currentRoomId = saved.currentRoomId || 'home';
            this.inventory = new Map(saved.inventory || []);
            this.flags = new Set(saved.flags || []);
            this.history = saved.history || [];
            this.startTime = saved.startTime || Date.now();
            this.playTime = saved.playTime || 0;
            this.language = saved.language || 'en';
        }
    }

    /**
     * Save current state to localStorage
     */
    save() {
        const data = {
            currentRoomId: this.currentRoomId,
            inventory: Array.from(this.inventory.entries()),
            flags: Array.from(this.flags),
            history: this.history.slice(-50), // Keep last 50 commands
            startTime: this.startTime,
            playTime: this.playTime + (Date.now() - this.startTime),
            language: this.language,
            savedAt: Date.now()
        };
        
        try {
            localStorage.setItem('terminus-save', JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Failed to save game:', e);
            return false;
        }
    }

    /**
     * Load state from localStorage
     */
    load() {
        try {
            const saved = localStorage.getItem('terminus-save');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.error('Failed to load game:', e);
        }
        return null;
    }

    /**
     * Clear saved state
     */
    clear() {
        try {
            localStorage.removeItem('terminus-save');
        } catch (e) {
            console.error('Failed to clear save:', e);
        }
        this.reset();
    }

    /**
     * Reset to initial state
     */
    reset() {
        this.currentRoomId = 'home';
        this.inventory.clear();
        this.flags.clear();
        this.history = [];
        this.startTime = Date.now();
        this.playTime = 0;
    }

    /**
     * Set current room
     */
    setCurrentRoom(roomId) {
        this.currentRoomId = roomId;
        this.save();
    }

    /**
     * Get current room id
     */
    getCurrentRoom() {
        return this.currentRoomId;
    }

    /**
     * Add item to inventory
     */
    addToInventory(item) {
        this.inventory.set(item.id, item);
        this.save();
    }

    /**
     * Remove item from inventory
     */
    removeFromInventory(itemId) {
        const removed = this.inventory.delete(itemId);
        if (removed) {
            this.save();
        }
        return removed;
    }

    /**
     * Check if item is in inventory
     */
    hasInInventory(itemId) {
        return this.inventory.has(itemId);
    }

    /**
     * Get inventory items
     */
    getInventory() {
        return Array.from(this.inventory.values());
    }

    /**
     * Set a game flag
     */
    setFlag(flag) {
        this.flags.add(flag);
        this.save();
    }

    /**
     * Check if flag is set
     */
    hasFlag(flag) {
        return this.flags.has(flag);
    }

    /**
     * Remove a flag
     */
    removeFlag(flag) {
        this.flags.delete(flag);
        this.save();
    }

    /**
     * Add command to history
     */
    addToHistory(command) {
        this.history.push({
            command,
            timestamp: Date.now()
        });
        this.save();
    }

    /**
     * Get command history
     */
    getHistory() {
        return this.history;
    }

    /**
     * Get total play time in seconds
     */
    getPlayTime() {
        return Math.floor((this.playTime + (Date.now() - this.startTime)) / 1000);
    }

    /**
     * Export save data as string (for sharing)
     */
    export() {
        const data = {
            currentRoomId: this.currentRoomId,
            inventory: Array.from(this.inventory.entries()),
            flags: Array.from(this.flags),
            playTime: this.playTime + (Date.now() - this.startTime)
        };
        return btoa(JSON.stringify(data));
    }

    /**
     * Import save data from string
     */
    import(saveString) {
        try {
            const data = JSON.parse(atob(saveString));
            this.currentRoomId = data.currentRoomId;
            this.inventory = new Map(data.inventory);
            this.flags = new Set(data.flags);
            this.playTime = data.playTime;
            this.save();
            return true;
        } catch (e) {
            console.error('Failed to import save:', e);
            return false;
        }
    }
}

// Export singleton instance
export const gameState = new GameState();
