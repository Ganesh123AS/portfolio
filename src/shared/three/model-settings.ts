import { themes } from "@/shared/theme";

export type ModelName = "computer" | "earth";

type Place = readonly [x: number, y: number, z: number];

export interface ModelSettings {
  readonly file: string;
  readonly camera: Place;
  readonly fieldOfView: number;
  readonly scale: number;
  readonly position: Place;
  readonly rotation: Place;
  readonly groundLight: string;
  readonly skyStrength: number;
  readonly centreStrength: number;
  readonly sun: Place;
  readonly sunStrength: number;
  readonly lowestAngle: number;
  readonly highestAngle: number;
  readonly turnSpeed: number;
}

export const modelSettings: Readonly<Record<ModelName, ModelSettings>> = {
  computer: {
    file: "/models/computer.glb",
    camera: [20, 3, 5],
    fieldOfView: 25,
    scale: 0.78,
    position: [0, -2.1, 0],
    rotation: [-0.01, -0.2, -0.1],
    groundLight: themes.light.inkSoft,
    skyStrength: 1.6,
    centreStrength: 2,
    sun: [12, 18, 10],
    sunStrength: 1.6,
    lowestAngle: Math.PI / 2.4,
    highestAngle: Math.PI / 2,
    turnSpeed: 0,
  },
  earth: {
    file: "/models/earth.glb",
    camera: [-4, 3, 6],
    fieldOfView: 45,
    scale: 2.75,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    groundLight: themes.light.paper,
    skyStrength: 3.2,
    centreStrength: 0,
    sun: [-6, 6, 8],
    sunStrength: 3,
    lowestAngle: Math.PI / 2,
    highestAngle: Math.PI / 2,
    turnSpeed: 1.2,
  },
};
