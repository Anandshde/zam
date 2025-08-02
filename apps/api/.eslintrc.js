module.exports = {
  extends: ["@zam-app/config/eslint/base.js"],
  parserOptions: {
    project: "./tsconfig.json",
    tsconfigRootDir: __dirname,
  },
};
