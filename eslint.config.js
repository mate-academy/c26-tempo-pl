import tseslint from "typescript-eslint";

export default [
  { ignores: ["node_modules/", "coverage/", "reference-run/"] },
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
];
