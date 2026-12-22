import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule, literalString } from "#helpers";

/** Whether the literal appears in an annotation that refers to a type. */
function isInAnnotation(node: TSESTree.TSLiteralType): boolean {
  let parent: TSESTree.Node | null = node.parent ?? null;
  while (parent !== null && parent.type !== "TSTypeAliasDeclaration") {
    if (parent.type === "TSTypeAnnotation") {
      return true;
    }
    parent = parent.parent ?? null;
  }
  return false;
}

/**
 * Whether the literal is the whole index of an indexed access type, as in
 * `HTMLElementTagNameMap["te-chart"]`. That key names a member of a map
 * someone else wrote, so it has no alias of its own to move into.
 */
function isIndexKey(node: TSESTree.TSLiteralType): boolean {
  const parent: TSESTree.Node = node.parent;
  return parent.type === "TSIndexedAccessType" && parent.indexType === node;
}

export const noInlineStringLiteralTypesRule: ExplicitRule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow quoted string literals in type annotations",
      url: docsUrl("no-inline-string-literal-types"),
    },
    schema: [],
    messages: {
      inlineStringLiteral: "Move this string literal type to a named type alias.",
    },
  },
  create(context) {
    return {
      TSLiteralType(node: TSESTree.TSLiteralType): void {
        if (literalString(node.literal) !== null && isInAnnotation(node) && !isIndexKey(node)) {
          context.report({ node, messageId: "inlineStringLiteral" });
        }
      },
    };
  },
};
