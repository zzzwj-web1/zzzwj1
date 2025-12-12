export enum TreeState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface DualPosition {
  scatter: [number, number, number];
  tree: [number, number, number];
  scale: number;
  rotationSpeed: number;
  rotationAxis: [number, number, number];
}

export interface OrnamentData extends DualPosition {
  color: string;
  type: 'sphere' | 'box';
}