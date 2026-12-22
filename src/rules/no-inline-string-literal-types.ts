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

/** Whether the node is one of the parameters of the function that holds it. */
function isParameter(node: TSESTree.Node): boolean {
  const holder: TSESTree.Node | null = node.parent ?? null;
  if (holder === null) {
    return false;
  }
  if (holder.type === "AssignmentPattern" || holder.type === "TSParameterProperty") {
    return isParameter(holder);
  }
  return (
    "params" in holder && holder.params.some((param: TSESTree.Node): boolean => param === node)
  );
}

/** Whether the annotation types a property or a parameter. */
function annotatesPropertyOrParameter(annotation: TSESTree.TSTypeAnnotation): boolean {
  const owner: TSESTree.Node = annotation.parent;
  switch (owner.type) {
    case "TSPropertySignature":
    case "PropertyDefinition":
    case "TSAbstractPropertyDefinition":
    case "AccessorProperty":
    case "TSAbstractAccessorProperty":
      return true;
    case "Identifier":
    case "ObjectPattern":
    case "ArrayPattern":
      return isParameter(owner);
    default:
      return false;
  }
}

/**
 * Whether the literal is the whole type of a property, a parameter, or an
 * indexed access key. One literal there is a fixed tag or value, not a set of
 * choices worth naming.
 */
function isSingleLiteral(node: TSESTree.TSLiteralType): boolean {
  const parent: TSESTree.Node = node.parent;
  if (parent.type === "TSIndexedAccessType") {
    return parent.indexType === node;
  }
  return parent.type === "TSTypeAnnotation" && annotatesPropertyOrParameter(parent);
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
        if (
          literalString(node.literal) !== null &&
          isInAnnotation(node) &&
          !isSingleLiteral(node)
        ) {
          context.report({ node, messageId: "inlineStringLiteral" });
        }
      },
    };
  },
};
