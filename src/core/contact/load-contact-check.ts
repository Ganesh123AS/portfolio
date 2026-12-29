import type * as ContactModule from "./contact-message";

export const loadContactCheck = async (): Promise<typeof ContactModule.checkContactMessage> =>
  (await import("./contact-message")).checkContactMessage;
