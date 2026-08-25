import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jest from "eslint-plugin-jest";
export default [
  {
    ignores: [
      "dist/",
      "build/",
      "coverage/",
      "node_modules/",
      "docs/",
      "scripts/",
      "public/",
      ".github/",
    ]
  },

  js.configs.recommended,

  react.configs.flat.recommended,

  react.configs.flat["jsx-runtime"],

  {
    files: ["**/*.{js,jsx}"],

    plugins: {
    react,
    "react-hooks": reactHooks,
    },

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",

      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      },

      globals: {
        ...globals.browser,
        ...globals.node,

        __VITE_ENV__: "readonly",
      }
    },

    rules: {
      "no-console": "error",
      "no-debugger": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react/display-name": "off",
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_"
        }
      ],

      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react/prop-types": "off"
    }
  },
  {
    files: [
      "src/interfaces/**/*.{js,jsx}",
      "src/components/**/*.{js,jsx}",
      "src/application/**/*.{js,jsx}",
      "src/features/**/hooks/**/*.{js,jsx}",
    ],
    ignores: [
      "**/*.test.{js,jsx}",
      "**/*.spec.{js,jsx}",
      "**/__tests__/**/*.{js,jsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["*.mock", "**/*.mock"],
              message:
                "UI code must go through a *.repository.js/*.api.js listX()/getX() function, never a *.mock.js file directly. See MOCK_DATA.md.",
            },
          ],
        },
      ],
    },
  },

  {
  files: [
  "vite.config.js",
  "vite.config.mjs",
  "babel.config.js",
  "scripts/**/*.mjs"
],

  languageOptions: {
    globals: {
      ...globals.node
    }
  }
},
 {
  files: [
    "**/*.test.{js,jsx}",
    "**/*.spec.{js,jsx}",
    "**/__tests__/**/*.{js,jsx}"
  ],

  ...jest.configs["flat/recommended"]
},
{
  files: [
    "**/*.test.{js,jsx}",
    "**/*.spec.{js,jsx}",
    "**/__tests__/**/*.{js,jsx}"
  ],

  rules: {
    "jest/expect-expect": [
      "warn",
      { assertFunctionNames: ["expect", "expectOpenFeedDetailCall"] }
    ]
  }
},
{
  files: [
    "**/*.contract.test.{js,jsx}"
  ],

  rules: {
    "jest/no-conditional-expect": "off"
  }
},
{
  settings: {
    react: {
      version: "detect"
    }
  }
},
{
  files: [
    "src/test-utils/**/*.js"
  ],

  languageOptions: {
    globals: {
      ...globals.jest
    }
  }
}

];