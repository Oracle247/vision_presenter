export interface MonitorInfo {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  scaleFactor: number;
  isPrimary: boolean;
}

export interface DisplayAssignment {
  monitorIndex: number;
  sceneId: string;
  label: string;  // e.g., "Projector", "Stage Monitor"
}
