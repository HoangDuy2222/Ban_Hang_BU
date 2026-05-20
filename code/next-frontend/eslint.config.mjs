// import { defineConfig, globalIgnores } from "eslint/config";
// import nextVitals from "eslint-config-next/core-web-vitals";
// import nextTs from "eslint-config-next/typescript";

// const eslintConfig = defineConfig([
//   ...nextVitals,
//   ...nextTs,
//   // Override default ignores of eslint-config-next.
//   globalIgnores([
//     // Default ignores of eslint-config-next:
//     ".next/**",
//     "out/**",
//     "build/**",
//     "next-env.d.ts",
//   ]),
// ]);

// export default eslintConfig;
import prettier from "eslint-config-prettier";

import {
  defineConfig,
  globalIgnores,
} from "eslint/config";

import nextVitals from
  "eslint-config-next/core-web-vitals";

import nextTs from
  "eslint-config-next/typescript";

import unusedImports from
  "eslint-plugin-unused-imports";

import boundaries from
  "eslint-plugin-boundaries";

import unicorn from
  "eslint-plugin-unicorn";

export default defineConfig([
  ...nextVitals,

  ...nextTs,

  prettier,

  {
    plugins: {
      "unused-imports":
        unusedImports,

      boundaries,

      unicorn,
    },

    settings: {
      "boundaries/elements": [
        {
          type: "components",

          pattern:
            "src/components/*",
        },

        {
          type: "features",

          pattern:
            "src/features/*",
        },

        {
          type: "services",

          pattern:
            "src/services/*",
        },

        {
          type: "hooks",

          pattern:
            "src/hooks/*",
        },

        {
          type: "utils",

          pattern:
            "src/utils/*",
        },
      ],
    },

    rules: {
      /**
       * Không dùng any
       */
      "@typescript-eslint/no-explicit-any":
        "error",

      /**
       * Không import dư
       */
      "unused-imports/no-unused-imports":
        "error",

      /**
       * Không để biến dư
       */
      "@typescript-eslint/no-unused-vars":
        [
          "warn",
          {
            argsIgnorePattern:
              "^_",

            varsIgnorePattern:
              "^_",
          },
        ],

      /**
       * Không dùng magic number
       */
      "no-magic-numbers": [
        "warn",
        {
          ignore: [0, 1],

          ignoreArrayIndexes:
            true,

          ignoreDefaultValues:
            true,
        },
      ],

      /**
       * Ép kebab-case filename
       */
      "unicorn/filename-case":
        [
          "error",
          {
            case: "kebabCase",
          },
        ],

      /**
       * Không console.log production
       */
      "no-console": [
        "warn",
        {
          allow: [
            "warn",
            "error",
          ],
        },
      ],

      /**
       * Không hard code URL localhost
       */
      "no-restricted-syntax": [
        "error",

        {
          selector:
            "Literal[value=/http:\\/\\/localhost/]",

          message:
            "Không hard code API URL. Hãy dùng env.",
        },

        /**
         * Không hard code màu HEX
         */
        {
          selector:
            "Literal[value=/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/]",

          message:
            "Không hard code mã màu. Hãy dùng theme/tailwind.",
        },
      ],

      /**
       * Boundaries rule
       */
      "boundaries/element-types":
        [
          "error",
          {
            default: "allow",

            rules: [
              {
                from:
                  "features",

                allow: [
                  "components",
                  "hooks",
                  "services",
                  "utils",
                ],
              },
            ],
          },
        ],
    },
  },

  globalIgnores([
    ".next/**",

    "out/**",

    "build/**",

    "next-env.d.ts",
  ]),
]);