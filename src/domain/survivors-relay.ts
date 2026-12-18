export type Channel = 'aid' | 'power';
export type Point = { x: number; y: number };
export interface RelayState {
  wave: number;
  stations: Record<Channel, Point>;
  history: { wave: number; channel: Channel }[];
  step: 'choose' | 'cross' | 'return' | 'done' | 'closed';
  charging?: Channel;
  progress: number;
  selected?: Channel;
  deadline: number;
  until: number;
  feedback?: 'aid' | 'power' | 'retry';
  feedbackUntil: number;
}
