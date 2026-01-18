
export const BLOCK_HEIGHT = 1;
export const INITIAL_WIDTH = 5;
export const INITIAL_DEPTH = 5;
export const BASE_SPEED = 0.1;
export const MAX_SPEED_MULTIPLIER = 3;
export const SPEED_INCREMENT_STEP = 3;
export const MIN_WIDTH_PERCENTAGE = 0.2;
export const CAMERA_OFFSET = 10;

export const COLORS = [
  '#FF5733', '#33FF57', '#3357FF', '#F333FF', '#FF33A1', 
  '#33FFF5', '#FFBD33', '#75FF33', '#BD33FF', '#FF3333'
];

export const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];
