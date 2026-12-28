import js from "@eslint/js";
import type { Rule } from "eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

const noComments: Rule.RuleModule = {
  meta: {
    type: "layout",
    fixable: "code",
    messages: { found: "Comments are not allowed. Use a clear name, or write the reason in docs." },
    schema: [],
  },
  create(context) {
    return {
      Program(): void {
        for (const comment of context.sourceCode.getAllComments()) {
          const { loc, range } = comment;
          if (!loc || !range) continue;
          context.report({
            loc,
            messageId: "found",
            fix: (fixer) => fixer.removeRange(range),
          });
        }
      },
    };
  },
};

export default defineConfig(
  globalIgnores([
    "out",
    ".next",
    "next-env.d.ts",
    ".wrangler",
    "playwright-report",
    "test-results",
    "coverage",
  ]),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  reactHooks.configs.flat.recommended,
  jsxA11y.flatConfigs.strict,
  {
    plugins: { local: { rules: { "no-comments": noComments } } },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "local/no-comments": "error",
      "jsx-a11y/no-noninteractive-element-to-interactive-role": ["error", { table: ["grid"] }],
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
      "@typescript-eslint/no-unsafe-type-assertion": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "FunctionDeclaration",
          message: "Write components and their helpers as arrow functions.",
        },
      ],
    },
  },
);
