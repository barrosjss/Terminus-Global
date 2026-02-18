/**
 * Internationalization system for Terminus
 * Handles language switching and translation loading
 */

class I18n {
    constructor() {
        this.currentLang = 'en';
        this.translations = {};
        this.listeners = [];
    }

    /**
     * Initialize the i18n system
     */
    async init() {
        const savedLang = localStorage.getItem('terminus-language');
        if (savedLang) {
            this.currentLang = savedLang;
        } else {
            // Default to browser language if available, otherwise English
            const browserLang = navigator.language || navigator.userLanguage;
            if (browserLang && browserLang.startsWith('es')) {
                this.currentLang = 'es';
            } else {
                this.currentLang = 'en';
            }
        }
        await this.loadTranslations(this.currentLang);
        this.updateUI();
    }

    /**
     * Load translations for a language
     */
    async loadTranslations(lang) {
        try {
            const response = await fetch(`locales/${lang}.json`);
            if (!response.ok) {
                throw new Error(`Failed to load ${lang} translations`);
            }
            this.translations = await response.json();
            this.currentLang = lang;
            localStorage.setItem('terminus-language', lang);
        } catch (error) {
            console.error('Error loading translations:', error);
            // Fallback to empty translations
            this.translations = {};
        }
    }

    /**
     * Switch to a different language
     */
    async setLanguage(lang) {
        if (lang === this.currentLang) return;
        await this.loadTranslations(lang);
        this.updateUI();
        this.notifyListeners();
    }

    /**
     * Get a translation by key
     * Supports nested keys using dot notation (e.g., 'commands.cd.description')
     */
    t(key, replacements = {}) {
        const keys = key.split('.');
        let value = this.translations;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return key; // Return key as fallback
            }
        }

        if (typeof value === 'string') {
            // Replace placeholders like {{name}}
            return value.replace(/\{\{(\w+)\}\}/g, (match, placeholder) => {
                return replacements[placeholder] !== undefined ? replacements[placeholder] : match;
            });
        }

        return key;
    }

    /**
     * Update all elements with data-i18n attribute
     */
    updateUI() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);
            
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });

        // Update HTML lang attribute
        document.documentElement.lang = this.currentLang;
    }

    /**
     * Add a listener for language changes
     */
    onLanguageChange(callback) {
        this.listeners.push(callback);
    }

    /**
     * Notify all listeners of language change
     */
    notifyListeners() {
        this.listeners.forEach(callback => callback(this.currentLang));
    }

    /**
     * Get current language
     */
    getCurrentLanguage() {
        return this.currentLang;
    }
}

// Export singleton instance
export const i18n = new I18n();
