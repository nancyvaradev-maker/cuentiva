import path from "node:path";
import { pathToFileURL } from "node:url";

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    let relative = specifier.slice(2);
    if (!relative.endsWith(".ts") && !relative.endsWith(".tsx") && !relative.endsWith(".js")) {
      relative = `${relative}.ts`;
    }
    return {
      shortCircuit: true,
      url: pathToFileURL(path.resolve(process.cwd(), "src", relative)).href,
    };
  }
  return nextResolve(specifier, context);
}
