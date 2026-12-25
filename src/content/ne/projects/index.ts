import type { Project } from "@/core/content/types";

import { coreBanking } from "./core-banking";
import { legalRemit } from "./legal-remit";
import { deliteStringify, nepaliSambat } from "./open-source";
import { ordermesh } from "./ordermesh";
import { brokerOffice, projectManagement } from "./short";
import { videoKyc } from "./video-kyc";

export const projects: readonly Project[] = [
  ordermesh,
  coreBanking,
  videoKyc,
  legalRemit,
  nepaliSambat,
  deliteStringify,
  brokerOffice,
  projectManagement,
];
