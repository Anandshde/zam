module.exports = {
  root: true,
  extends: ['@zam-app/config/eslint/base.js'],
  ignorePatterns: [
    'node_modules',
    'dist',
    'build',
    '.turbo',
    'coverage',
    '*.config.js',
    '.eslintrc.js',
  ],
}; 