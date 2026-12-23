import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule } from "#helpers";

/** A function type, `(a: A) => B`, or a constructor type, `new (a: A) => B`. */
type SignatureType = TSESTree.TSFunctionType | TSESTree.TSConstructorType;

/**
 * Whether this signature is the whole right-hand side of a type alias,
 * `type Listener = (event: Event) => void`, which is how one gets its name.
 */
function isNamedByAlias(node: SignatureType): boolean {
  const parent = node.parent;
  return parent.type === "TSTypeAliasDeclaration" && parent.typeAnnotation === node;
}

/**
 * `no-inline-function-types` - rejects a function or constructor type written
 * inline in a type position, `(event: Event) => void`.
 *
 * A signature with no name cannot be imported, documented, or pointed at, and
 * error messages print it in full. The one allowed place is a type alias whose
 * whole body is the signature, which is how it gets that name. Method, call, and
 * construct signatures in an interface are not function types and are untouched.
 */
export const noInlineFunctionTypesRule: ExplicitRule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow function and constructor types written inline instead of named",
      url: docsUrl("no-inline-function-types"),
    },
    schema: [],
    messages: {
      inlineFunctionType:
        "Function types written inline have no name. Declare it as a named type alias and use the name.",
    },
  },
  create(context) {
    function check(node: SignatureType): void {
      if (isNamedByAlias(node)) {
        return;
      }
      context.report({ node, messageId: "inlineFunctionType" });
    }
    return {
      TSFunctionType: check,
      TSConstructorType: check,
    };
  },
};
