/**
 * Main entry point for Terminus game
 */

import { Game } from './game/Game.js';
import { i18n } from './i18n.js';
import { gameState } from './game/GameState.js';

/**
 * Initialize the game when DOM is ready
 */
document.addEventListener('DOMContentLoaded', async () => {
    // Check if this is a full reset (URL has nocache param)
    const urlParams = new URLSearchParams(window.location.search);
    const isFullReset = urlParams.has('nocache');
    
    if (isFullReset) {
        // Clear all saved state for a fresh start
        try {
            localStorage.removeItem('terminus-save');
        } catch (e) {
            console.error('Failed to clear save on reset:', e);
        }
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Get DOM elements
    const terminalOutput = document.getElementById('terminal-output');
    const terminalInput = document.getElementById('terminal-input');
    const languageSelect = document.getElementById('language');
    const resetButton = document.getElementById('reset-game');
    const soundButton = document.getElementById('toggle-sound');

    // Validate required elements
    if (!terminalOutput || !terminalInput) {
        console.error('Terminal elements not found');
        return;
    }

    // Initialize game
    const game = new Game(terminalOutput, terminalInput);
    await game.init();

    // Setup language selector
    if (languageSelect) {
        // Set initial value
        languageSelect.value = i18n.getCurrentLanguage();
        
        languageSelect.addEventListener('change', async (e) => {
            const newLang = e.target.value;
            await i18n.setLanguage(newLang);
            
            // Reload page to apply new language to game content
            // This is the simplest approach for a complete refresh
            window.location.reload();
        });
    }

    // Setup reset button
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset the game? All progress will be lost.')) {
                game.reset();
            }
        });
    }

    // Setup sound toggle (placeholder for future sound implementation)
    let soundEnabled = false;
    if (soundButton) {
        soundButton.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundButton.textContent = soundEnabled 
                ? i18n.t('toggleSoundOn') 
                : i18n.t('toggleSound');
        });
    }

    // Handle window resize
    window.addEventListener('resize', () => {
        // Ensure terminal stays focused
        terminalInput.focus();
    });

    // Handle visibility change (save when tab is hidden)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            gameState.save();
        }
    });

    // Prevent accidental navigation away
    window.addEventListener('beforeunload', (e) => {
        gameState.save();
        // Only show warning if game is running
        if (game.isRunning) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl+L to clear terminal
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            // The terminal handles this internally
        }
        
        // Focus terminal on any key press (except when typing in inputs)
        if (!e.ctrlKey && !e.altKey && !e.metaKey) {
            const activeElement = document.activeElement;
            const isInput = activeElement && (
                activeElement.tagName === 'INPUT' || 
                activeElement.tagName === 'TEXTAREA' ||
                activeElement.tagName === 'SELECT'
            );
            
            if (!isInput && e.key.length === 1) {
                terminalInput.focus();
            }
        }
    });

    // Log initialization
    console.log('Terminus initialized successfully');
});

// Service Worker registration for offline play (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('./sw.js');
    });
}
