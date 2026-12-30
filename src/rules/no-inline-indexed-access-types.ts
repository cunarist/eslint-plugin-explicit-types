import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule } from "#helpers";

/** Whether the node is written in the body of a type alias, which gives it its name. */
function isInAliasBody(node: TSESTree.TSIndexedAccessType): boolean {
  let child: TSESTree.Node = node;
  let parent: TSESTree.Node | null = node.parent;
  // An annotation inside an alias, such as a member or a parameter, is a
  // position of its own that the alias does not name.
  while (parent !== null && parent.type !== "TSTypeAnnotation") {
    if (parent.type === "TSTypeAliasDeclaration") {
      return parent.typeAnnotation === child;
    }
    child = parent;
    parent = parent.parent ?? null;
  }
  return false;
}

/**
 * `no-inline-indexed-access-types` - rejects an indexed access type written
 * inline, `Settings["mode"]` or `Items[number]`.
 *
 * It makes the reader look up another type to learn this one. A type alias may
 * hold it, since indexed access is the only way to name a member of a type
 * someone else wrote, and the alias says what that member is.
 */
export const noInlineIndexedAccessTypesRule: ExplicitRule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow indexed access types written inline instead of named",
      url: docsUrl("no-inline-indexed-access-types"),
    },
    schema: [],
    messages: {
      inlineIndexedAccessType:
        "Indexed access types written inline have no name. Declare it as a named type alias and use the name.",
    },
  },
  create(context) {
    return {
      TSIndexedAccessType(node: TSESTree.TSIndexedAccessType): void {
        // In a chain, `A["b"]["c"]`, one alias names the whole, so only the
        // outermost access is reported.
        if (node.parent.type === "TSIndexedAccessType" || isInAliasBody(node)) {
          return;
        }
        context.report({ node, messageId: "inlineIndexedAccessType" });
      },
    };
  },
};
