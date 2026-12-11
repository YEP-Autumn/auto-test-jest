// 设备 profile：default｜套件：bugfix（test/misc/bugfix）
const { createJestConfig } = require("./jest.base.cjs");

module.exports = createJestConfig({ profile: "default", suite: "bugfix" });
