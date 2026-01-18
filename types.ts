
export interface Block {
  id: string;
  x: number;
  y: number;
  z: number;
  width: number;
  depth: number;
  color: string;
}

export interface FallingBlock extends Block {
  velocity: number;
}

export enum GameState {
  START,
  PLAYING,
  GAME_OVER
}

export enum Direction {
  X = 'x',
  Z = 'z'
}
