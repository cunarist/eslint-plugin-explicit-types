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
        if (literalString(node.literal) !== null && isInAnnotation(node)) {
          context.report({ node, messageId: "inlineStringLiteral" });
        }
      },
    };
  },
};
