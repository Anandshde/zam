module.exports = {
  extends: ["@zam-app/config/eslint/react.js"],
  parserOptions: {
    project: "./tsconfig.json",
    tsconfigRootDir: __dirname,
  },
};
