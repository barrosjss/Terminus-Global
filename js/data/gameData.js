/**
 * Game Data - Rooms, Items, and Story
 * This defines the complete game world
 */

import { Room } from '../entities/Room.js';
import { Item } from '../entities/Item.js';

/**
 * Create all game rooms
 */
export function createRooms(i18n) {
    const rooms = new Map();

    // Level 1: Starting area
    const home = new Room('home', i18n.t('rooms.home.name'), i18n.t('rooms.home.description'));
    const westernForest = new Room('westernForest', i18n.t('rooms.westernForest.name'), i18n.t('rooms.westernForest.description'));
    const spellCastingAcademy = new Room('spellCastingAcademy', i18n.t('rooms.spellCastingAcademy.name'), i18n.t('rooms.spellCastingAcademy.description'));
    const cave = new Room('cave', i18n.t('rooms.cave.name'), i18n.t('rooms.cave.description'), { locked: true });
    const terminusTown = new Room('terminusTown', i18n.t('rooms.terminusTown.name'), i18n.t('rooms.terminusTown.description'));

    // Build room tree structure
    home.addChild(westernForest);
    westernForest.addChild(spellCastingAcademy);
    westernForest.addChild(cave);
    home.addChild(terminusTown);

    // Store rooms
    rooms.set('home', home);
    rooms.set('westernForest', westernForest);
    rooms.set('spellCastingAcademy', spellCastingAcademy);
    rooms.set('cave', cave);
    rooms.set('terminusTown', terminusTown);

    return rooms;
}

/**
 * Create all game items
 */
export function createItems(i18n) {
    const items = new Map();

    // Welcome letter
    const welcomeLetter = new Item(
        'welcomeLetter',
        i18n.t('items.welcomeLetter.name'),
        i18n.t('items.welcomeLetter.description'),
        { validCommands: ['less', 'grep'] }
    );

    // Sign at academy
    const sign = new Item(
        'sign',
        i18n.t('items.sign.name'),
        i18n.t('items.sign.description'),
        { validCommands: ['less', 'grep'] }
    );

    // Boulder blocking cave
    const boulder = new Item(
        'boulder',
        i18n.t('items.boulder.name'),
        i18n.t('items.boulder.description'),
        { 
            validCommands: ['less', 'mv'],
            metadata: { canMove: true, destination: 'cave' }
        }
    );

    // Chest in cave - now an executable script
    const chest = new Item(
        'chest',
        i18n.t('items.chest.name'),
        i18n.t('items.chest.description'),
        { 
            validCommands: ['less', 'sudo'],
            metadata: { isScript: true, executable: true }
        }
    );

    items.set('welcomeLetter', welcomeLetter);
    items.set('sign', sign);
    items.set('boulder', boulder);
    items.set('chest', chest);

    return items;
}

/**
 * Place items in rooms
 */
export function placeItems(rooms, items) {
    // Home items
    rooms.get('home').addItem(items.get('welcomeLetter'));

    // Academy items
    rooms.get('spellCastingAcademy').addItem(items.get('sign'));

    // Forest items
    rooms.get('westernForest').addItem(items.get('boulder'));

    // Cave items
    rooms.get('cave').addItem(items.get('chest'));

    return rooms;
}

/**
 * Add special commands to rooms
 */
export function setupRoomCommands(rooms, i18n) {
    // Add advanced commands to certain rooms
    rooms.get('home').addCommand('mv').addCommand('cp').addCommand('rm').addCommand('touch');
    rooms.get('terminusTown').addCommand('grep').addCommand('sudo');
    
    return rooms;
}

/**
 * Get game story events
 */
export function getStoryEvents(i18n) {
    return {
        intro: i18n.t('story.intro'),
        level1Start: i18n.t('story.level1Start'),
        academyEntrance: i18n.t('story.academyEntrance'),
        caveUnlocked: i18n.t('story.caveUnlocked'),
        foundKey: i18n.t('story.foundKey')
    };
}

/**
 * Initialize complete game world
 */
export function initializeGameWorld(i18n) {
    const rooms = createRooms(i18n);
    const items = createItems(i18n);
    
    placeItems(rooms, items);
    setupRoomCommands(rooms, i18n);
    
    const story = getStoryEvents(i18n);

    return {
        rooms,
        items,
        story,
        startingRoom: 'home'
    };
}
