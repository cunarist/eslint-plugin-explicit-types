import type { RuleTextEdit } from "@eslint/core";
import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule, literalString } from "#helpers";

/** `ONE`, `ONE_TWO`, `HTTP2_PUSH` - uppercase segments joined by underscores. */
const UPPER_SNAKE_CASE_PATTERN = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/u;

/** A lowercase letter or digit followed by an uppercase one: a camelCase word break. */
const CAMEL_BREAK_PATTERN = /(?<before>[a-z0-9])(?<after>[A-Z])/gu;

/** An acronym followed by a capitalized word, as in `HTTPServer`. */
const ACRONYM_BREAK_PATTERN = /(?<before>[A-Z])(?<after>[A-Z][a-z])/gu;

/** Runs of anything but ASCII letters and digits. */
const SEPARATOR_PATTERN = /[^A-Za-z0-9]+/u;

/** `in progress`, `inProgress`, `in-progress` -> `IN_PROGRESS`. */
function toUpperSnakeCase(value: string): string {
  return value
    .replaceAll(CAMEL_BREAK_PATTERN, "$<before>_$<after>")
    .replaceAll(ACRONYM_BREAK_PATTERN, "$<before>_$<after>")
    .split(SEPARATOR_PATTERN)
    .filter((word) => word !== "")
    .join("_")
    .toUpperCase();
}

/**
 * Whether the literal is the whole index of an indexed access type, as in
 * `HTMLElementTagNameMap["te-chart"]`. That key names a member of a map
 * someone else wrote, not a token of yours. Module names, including the one in
 * `import("package")`, are plain literals rather than literal types, so the
 * visitor never sees them.
 */
function isIndexKey(node: TSESTree.TSLiteralType): boolean {
  const parent: TSESTree.Node = node.parent;
  return parent.type === "TSIndexedAccessType" && parent.indexType === node;
}

/** The string members of the union that holds the literal, if any. */
function siblingStrings(node: TSESTree.TSLiteralType): Set<string> {
  const members = new Set<string>();
  const parent: TSESTree.Node = node.parent;
  if (parent.type !== "TSUnionType") {
    return members;
  }
  for (const member of parent.types) {
    if (member.type === "TSLiteralType") {
      const value = literalString(member.literal);
      if (value !== null) {
        members.add(value);
      }
    }
  }
  return members;
}

/**
 * `upper-snake-string-unions` - requires every string literal type to be
 * UPPER_SNAKE_CASE, whether it is a union member or stands alone.
 *
 * A string union is an enumeration written in the type system. Casing it like a
 * constant rather than like prose is what keeps the member set readable as a
 * closed list of tokens instead of a set of display strings.
 *
 * Every literal type is checked, not only the ones behind a type alias or in a
 * union. A union written inline on an interface member is the same enumeration,
 * and a lone literal such as a discriminant tag is one value of an enumeration
 * split across variants.
 */
export const upperSnakeStringUnionsRule: ExplicitRule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce UPPER_SNAKE_CASE for string literal types, in unions or alone",
      url: docsUrl("upper-snake-string-unions"),
    },
    hasSuggestions: true,
    schema: [],
    messages: {
      notUpperSnake: 'String literal type "{{value}}" is not in UPPER_SNAKE_CASE.',
      rewrite: 'Rewrite "{{value}}" as "{{suggestion}}".',
    },
  },
  create(context) {
    return {
      TSLiteralType(node: TSESTree.TSLiteralType): void {
        const value = literalString(node.literal);
        if (value === null || UPPER_SNAKE_CASE_PATTERN.test(value) || isIndexKey(node)) {
          return;
        }
        const suggestion = toUpperSnakeCase(value);
        const literal = node.literal;
        // Another member already spelled this way would make the rewrite a
        // duplicate, and a spelling the pattern rejects is no fix at all.
        const rewritable =
          UPPER_SNAKE_CASE_PATTERN.test(suggestion) && !siblingStrings(node).has(suggestion);
        const quote = context.sourceCode.text.charAt(literal.range[0]);
        context.report({
          node,
          messageId: "notUpperSnake",
          data: { value },
          suggest: rewritable
            ? [
                {
                  messageId: "rewrite",
                  data: { value, suggestion },
                  fix: (fixer): RuleTextEdit =>
                    fixer.replaceText(literal, quote + suggestion + quote),
                },
              ]
            : [],
        });
      },
    };
  },
};
