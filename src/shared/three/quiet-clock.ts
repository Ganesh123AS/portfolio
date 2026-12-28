import { setConsoleFunction } from "three";

const clockNotice = "THREE.Clock: This module has been deprecated";

setConsoleFunction((type, message, ...details) => {
  if (!message.startsWith(clockNotice)) console[type](message, ...details);
});
