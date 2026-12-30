import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule } from "#helpers";

/**
 * Whether the access has no name yet. The body of a type alias names it, and
 * so does naming an access around it, as in `A["b"]["c"]` or `A[B["c"]]`.
 */
function isUnnamed(node: TSESTree.TSIndexedAccessType): boolean {
  let parent: TSESTree.Node | null = node.parent;
  // An annotation or a type parameter inside an alias is a position of its own,
  // which the alias does not name.
  while (
    parent !== null &&
    parent.type !== "TSTypeAnnotation" &&
    parent.type !== "TSTypeParameterDeclaration"
  ) {
    if (parent.type === "TSTypeAliasDeclaration" || parent.type === "TSIndexedAccessType") {
      return false;
    }
    parent = parent.parent ?? null;
  }
  return true;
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
        if (isUnnamed(node)) {
          context.report({ node, messageId: "inlineIndexedAccessType" });
        }
      },
    };
  },
};
