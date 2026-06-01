const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const docs = {
  guide: fs.readFileSync(path.join(root, "docs", "使用教程.md"), "utf8"),
  configuration: fs.readFileSync(path.join(root, "docs", "配置教程.md"), "utf8"),
};

fs.writeFileSync(
  path.join(root, "docs", "content.js"),
  `window.NEATCOPY_DOCS = ${JSON.stringify(docs, null, 2)};\n`,
  "utf8",
);

console.log("Updated docs/content.js");
