import type { ComponentType } from "react";

import type { Tone } from "@/shared/ui/tones";

import { BankDrawing } from "./drawings/bank-drawing";
import { BrokerDrawing } from "./drawings/broker-drawing";
import { KycDrawing } from "./drawings/kyc-drawing";
import { RemitDrawing } from "./drawings/remit-drawing";
import { SharesDrawing } from "./drawings/shares-drawing";
import { StaffDrawing } from "./drawings/staff-drawing";
import { TasksDrawing } from "./drawings/tasks-drawing";
import { TravelDrawing } from "./drawings/travel-drawing";

export interface ProjectLook {
  readonly tone: Tone;
  readonly drawing: ComponentType | undefined;
}

const looks = new Map<string, ProjectLook>([
  ["core-banking-shell", { tone: "marigold", drawing: BankDrawing }],
  ["account-opening-video-kyc", { tone: "sky", drawing: KycDrawing }],
  ["legal-remit", { tone: "rose", drawing: RemitDrawing }],
  ["fly-lumbini", { tone: "jade", drawing: TravelDrawing }],
  ["broker-office-management", { tone: "sky", drawing: BrokerDrawing }],
  ["portfolio-management-system", { tone: "rose", drawing: SharesDrawing }],
  ["hrms", { tone: "jade", drawing: StaffDrawing }],
  ["project-management-system", { tone: "sky", drawing: TasksDrawing }],
]);

const plainLook: ProjectLook = { tone: "marigold", drawing: undefined };

export function lookOf(slug: string): ProjectLook {
  return looks.get(slug) ?? plainLook;
}
