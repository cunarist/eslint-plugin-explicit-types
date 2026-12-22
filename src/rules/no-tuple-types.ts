import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule } from "#helpers";

/**
 * `no-tuple-types` - rejects a tuple type in any type position, `[number, string]`.
 *
 * Tuple fields have no names, so what each one means is unclear at every use
 * site, `result[0]`. An interface with named fields, destructured by name, says
 * it. A tuple is also a loophole around `no-inline-object-types`.
 */
export const noTupleTypesRule: ExplicitRule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow tuple types, whose fields have no names",
      url: docsUrl("no-tuple-types"),
    },
    schema: [],
    messages: {
      tupleType:
        "Tuple fields have no names, so their meaning is unclear where they are used. Use an interface with named fields and destructure it by name.",
    },
  },
  create(context) {
    return {
      TSTupleType(node: TSESTree.TSTupleType): void {
        context.report({ node, messageId: "tupleType" });
      },
    };
  },
};
