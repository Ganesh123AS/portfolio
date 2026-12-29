export const fullLife = 100;
const lowLife = 60;
const criticalLife = 30;

export type LifeState = "good" | "low" | "critical";

export function readLifeState(life: number): LifeState {
  if (life < criticalLife) return "critical";
  return life <= lowLife ? "low" : "good";
}
