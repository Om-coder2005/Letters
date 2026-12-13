import module from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const srcRoot = path.resolve(process.cwd(), "src");

module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const relative = specifier.slice(2);
      const targetTs = path.join(srcRoot, `${relative}.ts`);
      return nextResolve(pathToFileURL(targetTs).href, context);
    }
    return nextResolve(specifier, context);
  },
});
