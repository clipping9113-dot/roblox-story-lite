// look.js — story.look: 'clean' = the polished town look (soft daylight, fresh palette, rounder shapes, sharper faces, soft background).
// Without it every older story renders exactly as before. setLook() must run before anything is built.
export const look = { clean: false };
export function setLook(name) { look.clean = name === 'clean'; }

// scenery colours, old -> clean. Only used for places and things, never for the cast's own clothes.
const SWAP = {
  '#3f9a3a': '#5cc46a', '#4fae43': '#74d07a', '#358a34': '#4bb562', '#3f8a34': '#5cc46a', '#7a5233': '#a9785a',          // leaves, trunks
  '#f2e3c6': '#ffeccb', '#cfe3f3': '#cfe9fb', '#f6d1c5': '#ffd3c4', '#dfe8c9': '#d9f0d2', '#f3f0e8': '#fffaf0', '#e6d5f0': '#e6dcfb', '#ffe9a8': '#ffe7a0', '#c9d8e8': '#cfe0fa', // walls
  '#c4473a': '#f0705c', '#5a6378': '#6f87b5', '#3d6aa8': '#4f8fdc', '#7b4a32': '#c98862', '#4f6a3a': '#4fae9a',          // roofs
  '#2f5aa8': '#4a86dc', '#2f6a3a': '#45ad78', '#8b2f2f': '#e8685a', '#3a3f55': '#5b6a94',                                // shutters
  '#9a958c': '#dcd8d0', '#b9b2a5': '#ece7dd', '#5a5550': '#a39a92', '#2b2f38': '#46506b', '#f4f1ea': '#ffffff',
  '#e9dcc4': '#fff0d8', '#cfe0c4': '#d8f0dc', '#f0e3c0': '#fff0cf', '#d9d3f2': '#e4defc', '#e7e1d2': '#fdf3e2', '#ece2cf': '#fff1dc', '#2f5a3e': '#3f8f72',
};
export const swap = (c) => (look.clean && typeof c === 'string' && SWAP[c.toLowerCase()]) || c;
