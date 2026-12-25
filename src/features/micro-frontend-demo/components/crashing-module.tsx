export function CrashingModule(): never {
  throw new Error("This sample module was asked to crash");
}
