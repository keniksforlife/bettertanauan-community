import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import ts from "typescript";
for (const dir of ["src", "scripts", "tests", "examples", "data", "town"]) {
  for (const item of readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    assert(!item.isSymbolicLink());
    if (!item.isFile() || item.name.endsWith(".webp")) continue;
    const file = item.parentPath + "/" + item.name;
    const text = readFileSync(file, "utf8");
    assert.doesNotMatch(text, /^(<<<<<<<|>>>>>>>|=======)/m, file);
    if (file.endsWith(".json")) JSON.parse(text);
    if (!dir.startsWith("test") && !dir.startsWith("script"))
      assert.doesNotMatch(
        text,
        /-----BEGIN .*PRIVATE KEY|https?:\/\/[^\s"']+@|[?&](?:token|api_key|signature)=|\bgithub_pat_|ghp_[A-Za-z0-9]{30,}|tanauancity\.gov\.ph|\.sites-checkout|[.]chatgpt[.]site/i,
        file,
      );
    if (/\.(?:jsx?|tsx?|mjs)$/.test(file)) {
      const source = ts.createSourceFile(
        file,
        text,
        ts.ScriptTarget.Latest,
        true,
      );
      assert.equal(source.parseDiagnostics.length, 0, file);
      function visit(node) {
        if (
          ts.isCallExpression(node) &&
          ["eval", "Function"].includes(node.expression.getText())
        )
          throw Error("Dynamic code in " + file);
        if (ts.isDebuggerStatement(node)) throw Error("Debugger in " + file);
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
}
const cfg = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const project = ts.parseJsonConfigFileContent(cfg.config, ts.sys, ".", {
  allowJs: true,
  checkJs: true,
});
const program = ts.createProgram(project.fileNames, project.options);
const unresolved = program
  .getSemanticDiagnostics()
  .filter((d) => [2304, 2552, 2448, 2307].includes(d.code));
for (const d of unresolved)
  console.error(
    d.file.fileName,
    ts.flattenDiagnosticMessageText(d.messageText, " "),
  );
assert.equal(unresolved.length, 0, "Unresolved names or imports");
