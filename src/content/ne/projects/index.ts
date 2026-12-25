import type { Project } from "@/core/content/types";

import { coreBanking } from "./core-banking";
import { legalRemit } from "./legal-remit";
import { deliteStringify, nepaliSambat } from "./open-source";
import { ordermesh } from "./ordermesh";
import { brokerOffice, flyLumbini, hrms, portfolioManagement, projectManagement } from "./short";
import { videoKyc } from "./video-kyc";

export const projects: readonly Project[] = [
  coreBanking,
  videoKyc,
  legalRemit,
  flyLumbini,
  brokerOffice,
  portfolioManagement,
  hrms,
  projectManagement,
  ordermesh,
  nepaliSambat,
  deliteStringify,
];
