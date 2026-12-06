// The checkable half of AGENTS.md: types, error handling, sizes, feature boundaries.
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

const appRestrictedPaths = [
  {
    name: "@lean/ui",
    message:
      "Import from @lean/ui/<module> or @lean/ui/primitives/<module> so pages only bundle what they use.",
  },
];

const appRestrictedPatterns = [
  {
    group: ["@/utils", "@/utils/*", "@/helpers", "@/helpers/*"],
    message: "Use a concept-named module; catch-all utils/helpers modules are not allowed.",
  },
];

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/next-env.d.ts",
      "**/components/ui/**",
      "packages/ui/src/ui/**",
      "packages/ui/src/hooks/**",
      "apps/mobile/**",
      "docs/.vitepress/cache/**",
      "docs/.vitepress/dist/**",
      "packages/db/migrations/**",
      "storage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-empty": ["error", { allowEmptyCatch: false }],
      "no-warning-comments": ["error", { terms: ["todo", "fixme", "hack"], location: "start" }],
      // Prettier owns line breaks.
      "no-unexpected-multiline": "off",
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSEnumDeclaration",
          message: "Use an as-const tuple plus a union type; use z.enum at runtime boundaries.",
        },
      ],
      complexity: ["error", 10],
      "max-params": ["error", 4],
      "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["error", { max: 60, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["apps/api/src/modules/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*/*.repository", "../*/*.repository.js"],
              message: "Cross-feature access goes through the other feature's exported service.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/admin/**/*.ts", "apps/admin/**/*.tsx", "apps/web/**/*.ts", "apps/web/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: appRestrictedPaths,
          patterns: appRestrictedPatterns,
        },
      ],
    },
  },
  {
    files: ["packages/ui/src/**/*.ts", "packages/ui/src/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@lean/next-bff", "@lean/next-bff/*"],
              message:
                "@lean/ui is presentational; endpoint, transport and session knowledge belongs to apps or @lean/next-bff.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "apps/admin/components/**/*form.tsx",
      "apps/admin/components/**/*table.tsx",
      "apps/web/components/**/*form.tsx",
      "apps/web/components/**/*table.tsx",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            ...appRestrictedPaths,
            {
              name: "@lean/next-bff/client",
              message: "Forms and tables are views; pass mutations in as callbacks.",
            },
            {
              name: "@lean/next-bff/resource",
              message: "Forms and tables are views; pass server data in as props.",
            },
          ],
          patterns: [
            ...appRestrictedPatterns,
            {
              group: ["@lean/next-bff/use-*"],
              message:
                "Forms and tables are views; resource hooks belong to screens or containers.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "apps/admin/app/**/page.tsx",
      "apps/web/app/**/page.tsx",
      "apps/admin/components/**/*screen.tsx",
      "apps/web/components/**/*screen.tsx",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            ...appRestrictedPaths,
            {
              name: "@lean/next-bff/client",
              message:
                "Screens orchestrate actions/hooks; raw transport belongs in action modules.",
            },
            {
              name: "@lean/next-bff/resource",
              message:
                "Screens wire resource hooks; endpoint construction belongs inside those hooks.",
            },
          ],
          patterns: appRestrictedPatterns,
        },
      ],
    },
  },
  {
    files: [
      "apps/admin/components/**/*.ts",
      "apps/web/components/**/*.ts",
      "packages/ui/src/**/*.ts",
      "packages/ui/src/**/*.tsx",
      "packages/next-bff/src/auth-actions.ts",
      "packages/next-bff/src/contracts.ts",
      "packages/next-bff/src/return-path.ts",
      "packages/next-bff/src/use-*.ts",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[object.name='process'][property.name='env']",
          message:
            "Client/browser modules do not read raw env; use a concept-named server config module.",
        },
        {
          selector: "CallExpression[callee.name='fetch']",
          message: "Browser feature modules use the BFF transport helpers instead of raw fetch.",
        },
      ],
    },
  },
  {
    files: ["apps/admin/**/*.tsx", "apps/web/**/*.tsx"],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[object.name='process'][property.name='env']",
          message:
            "React modules do not read raw env; use a concept-named server config module or NEXT_PUBLIC config.",
        },
        {
          selector: "CallExpression[callee.name='fetch']",
          message: "React modules use the BFF transport helpers instead of raw fetch.",
        },
      ],
    },
  },
  {
    files: ["**/__tests__/**", "**/test/**", "**/*.spec.ts"],
    rules: { "max-lines-per-function": "off" },
  },
);
