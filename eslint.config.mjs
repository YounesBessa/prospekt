// ESLint flat config (ESLint 9). Mirrors the former .eslintrc.json:
// next + eslint:recommended + react/recommended + typescript-eslint/recommended + prettier.
import js from "@eslint/js";
import next from "eslint-config-next";
import prettierRecommended from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import globals from "globals";
import tseslint from "typescript-eslint";

const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "node_modules/**",
      "next-env.d.ts",
    ],
  },
  ...next,
  js.configs.recommended,
  react.configs.flat.recommended,
  ...tseslint.configs.recommended,
  prettierRecommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      "react/jsx-filename-extension": [1, { extensions: [".tsx", ".ts"] }],
      "react/jsx-props-no-spreading": [0],
      "react/react-in-jsx-scope": "off",
      "react/jsx-indent-props": ["error", 2],
      "import/extensions": [0],
      semi: ["error", "always"],
      quotes: ["error", "double"],
      "no-console": 0,
      "prettier/prettier": ["error", { endOfLine: "auto" }],
    },
  },
];

export default config;
