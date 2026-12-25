import type { ComponentType } from "react";

import { BankDrawing } from "./drawings/bank-drawing";
import { BrokerDrawing } from "./drawings/broker-drawing";
import { KycDrawing } from "./drawings/kyc-drawing";
import { RemitDrawing } from "./drawings/remit-drawing";
import { SharesDrawing } from "./drawings/shares-drawing";
import { StaffDrawing } from "./drawings/staff-drawing";
import { TasksDrawing } from "./drawings/tasks-drawing";
import { TravelDrawing } from "./drawings/travel-drawing";

const drawings = new Map<string, ComponentType>([
  ["core-banking-shell", BankDrawing],
  ["account-opening-video-kyc", KycDrawing],
  ["legal-remit", RemitDrawing],
  ["fly-lumbini", TravelDrawing],
  ["broker-office-management", BrokerDrawing],
  ["portfolio-management-system", SharesDrawing],
  ["hrms", StaffDrawing],
  ["project-management-system", TasksDrawing],
]);

export function drawingOf(slug: string): ComponentType | undefined {
  return drawings.get(slug);
}
