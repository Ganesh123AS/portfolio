import type { CodeReader } from "@/core/code/code-reader";
import { AlgorithmCodeReader } from "@/infrastructure/code/algorithm-code-reader";

export const codeReader: CodeReader = new AlgorithmCodeReader();
