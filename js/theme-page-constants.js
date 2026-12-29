/*
=====================================================================
Change Log - Theme Constants
=====================================================================
change no: #1
description: Extract scroll-reactive section color palettes and IDs into an immutable constants file
date: Dec 29, 2026
=====================================================================
*/

const THEME_CONFIG = Object.freeze({
    MAIN_THEME: Object.freeze({
        id: 'main',
        name: 'black-gold',
        bg: Object.freeze([0, 0, 0]),
        dot: Object.freeze([240, 196, 80]),
        base: Object.freeze([200, 220, 255]),
        bloom: 0.90
    }),

    SECTION_IDS: Object.freeze([
        'stack',
        'projects',
        'trajectory',
        'profile'
    ]),

    SCROLL_PALETTES: Object.freeze([
        Object.freeze({
            name: 'purple',
            bg: Object.freeze([101, 54, 122]),
            dot: Object.freeze([66, 38, 87]),
            base: Object.freeze([66, 38, 87]),
            bloom: 0.00
        }),
        Object.freeze({
            name: 'blue',
            bg: Object.freeze([57, 82, 139]),
            dot: Object.freeze([227, 209, 159]),
            base: Object.freeze([227, 209, 159]),
            bloom: 0.30
        }),
        Object.freeze({
            name: 'yellow',
            bg: Object.freeze([237, 164, 0]),
            dot: Object.freeze([236, 210, 185]),
            base: Object.freeze([236, 210, 185]),
            bloom: 0.16
        }),
        Object.freeze({
            name: 'red',
            bg: Object.freeze([224, 11, 33]),
            dot: Object.freeze([44, 26, 26]),
            base: Object.freeze([44, 26, 26]),
            bloom: 0.00
        })
    ])
});