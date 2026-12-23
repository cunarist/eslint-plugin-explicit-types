/**
 * The `project` plugin's ports of `@hugoalh/deno-lint-rules` 0.8.3
 * `recommended` rules about types and classes, which the old Deno config
 * loaded and Oxlint has no built-in for: `no-duplicate-interfaces`,
 * `no-duplicate-types`, and `no-modifier-private`. Each keeps its original
 * name and behavior. `restricted-types` is the repo's own, copied from
 * memona-home.
 *
 * @module
 */

import type { TSESTree } from "@typescript-eslint/types";

import type { ProjectRule } from "./project-lint-types.ts";

/** Node keys that say where a node is, not what it is, in ESLint and Oxlint. */
const POSITION_KEYS: Set<string> = new Set<string>(["parent", "range", "loc", "start", "end"]);

/** Node types whose member lists mean the same in any order. */
const UNORDERED_TYPES: Set<string> = new Set<string>([
  "TSInterfaceBody",
  "TSTypeLiteral",
  "TSUnionType",
  "TSIntersectionType",
]);

/** A class member that can carry the `private` keyword. */
type AccessibilityCarrier =
  | TSESTree.AccessorProperty
  | TSESTree.MethodDefinition
  | TSESTree.PropertyDefinition
  | TSESTree.TSAbstractAccessorProperty
  | TSESTree.TSAbstractMethodDefinition
  | TSESTree.TSAbstractPropertyDefinition
  | TSESTree.TSParameterProperty;

/**
 * A node's shape as text, without positions, so two declarations compare
 * alike wherever they sit. Members of a type literal, interface body,
 * union, or intersection are sorted, since their order means nothing.
 */
function serialize(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => serialize(item)).join(",")}]`;
  }
  if (typeof value !== "object" || value === null) {
    return JSON.stringify(value) ?? "undefined";
  }
  const unordered = "type" in value && UNORDERED_TYPES.has(String(value.type));
  const parts = Object.entries(value)
    .filter(([key]) => !POSITION_KEYS.has(key))
    .map(([key, child]) => {
      const text =
        unordered && Array.isArray(child)
          ? `[${child
              .map((item) => serialize(item))
              .toSorted()
              .join(",")}]`
          : serialize(child);
      return `${key}:${text}`;
    });
  return `{${parts.join(",")}}`;
}

/** A type guard that narrows a node to `T`. */
type NodeGuard<T extends TSESTree.Node> = (node: TSESTree.Node) => node is T;

/** The key a node is grouped under. */
type GroupKey<T> = (node: T) => string;

/** The top-level declarations in a block, exported or not, that `matches`. */
function declarationsOf<T extends TSESTree.Node>(
  statements: TSESTree.Node[],
  matches: NodeGuard<T>,
): T[] {
  const found: T[] = [];
  for (const statement of statements) {
    const declaration =
      statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (declaration !== null && matches(declaration)) {
      found.push(declaration);
    }
  }
  return found;
}

/** Whether a node is an interface declaration. */
function isInterface(node: TSESTree.Node): node is TSESTree.TSInterfaceDeclaration {
  return node.type === "TSInterfaceDeclaration";
}

/** Whether a node is a type alias declaration. */
function isTypeAlias(node: TSESTree.Node): node is TSESTree.TSTypeAliasDeclaration {
  return node.type === "TSTypeAliasDeclaration";
}

/** Groups nodes by a key and returns the groups with more than one node. */
function duplicateGroups<T>(nodes: T[], keyOf: GroupKey<T>): T[][] {
  const groups = Map.groupBy(nodes, keyOf);
  return [...groups.values()].filter((group) => group.length > 1);
}

/** What an interface declares, its `extends` list included. */
function interfaceShape(node: TSESTree.TSInterfaceDeclaration): string {
  return `${serialize(node.extends)}&${serialize(node.body)}`;
}

/**
 * `no-duplicate-interfaces` - two interfaces in one block with the same
 * name, which merge silently, or with the same shape, which could be one.
 */
export const noDuplicateInterfacesRule: ProjectRule = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow interfaces with the same name or shape in one block" },
    schema: [],
    messages: {
      sameShape: "Found multiple interfaces with the same shape, possibly mergeable.",
      sameName: "Found multiple interfaces named '{{name}}', possibly not intended.",
    },
  },
  create(context) {
    function check(statements: TSESTree.Node[]): void {
      const nodes = declarationsOf(statements, isInterface);
      for (const node of duplicateGroups(nodes, interfaceShape).flat()) {
        context.report({ node, messageId: "sameShape" });
      }
      for (const node of duplicateGroups(nodes, (each) => each.id.name).flat()) {
        context.report({ node, messageId: "sameName", data: { name: node.id.name } });
      }
    }
    return {
      BlockStatement: (node: TSESTree.BlockStatement): void => {
        check(node.body);
      },
      Program: (node: TSESTree.Program): void => {
        check(node.body);
      },
    };
  },
};

/** `no-duplicate-types` - two type aliases in one block with the same type. */
export const noDuplicateTypesRule: ProjectRule = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow type aliases with the same type in one block" },
    schema: [],
    messages: { sameShape: "Found multiple types with the same shape, possibly mergeable." },
  },
  create(context) {
    function check(statements: TSESTree.Node[]): void {
      const nodes = declarationsOf(statements, isTypeAlias);
      for (const node of duplicateGroups(nodes, (each) => serialize(each.typeAnnotation)).flat()) {
        context.report({ node, messageId: "sameShape" });
      }
    }
    return {
      BlockStatement: (node: TSESTree.BlockStatement): void => {
        check(node.body);
      },
      Program: (node: TSESTree.Program): void => {
        check(node.body);
      },
    };
  },
};

/**
 * `no-modifier-private` - class members are made private with `#`, never the
 * `private` keyword, which only TypeScript enforces. A `private constructor`
 * has no `#` form and stays allowed.
 */
export const noModifierPrivateRule: ProjectRule = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow the private modifier" },
    schema: [],
    messages: { private: "Use a # private name instead of the private modifier." },
  },
  create(context) {
    function check(node: AccessibilityCarrier): void {
      const isConstructor = node.type === "MethodDefinition" && node.kind === "constructor";
      if (node.accessibility === "private" && !isConstructor) {
        context.report({ node, messageId: "private" });
      }
    }
    return {
      AccessorProperty: check,
      MethodDefinition: check,
      PropertyDefinition: check,
      TSAbstractAccessorProperty: check,
      TSAbstractMethodDefinition: check,
      TSAbstractPropertyDefinition: check,
      TSParameterProperty: check,
    };
  },
};

/** A node that may carry a `readonly` modifier. */
type ReadonlyCarrier =
  | TSESTree.PropertyDefinition
  | TSESTree.TSIndexSignature
  | TSESTree.TSParameterProperty
  | TSESTree.TSPropertySignature;

/** The built-in readonly collection types, banned like the keyword. */
const READONLY_TYPE_NAMES = new Set<string>(["ReadonlyArray", "ReadonlyMap", "ReadonlySet"]);

/** The two sides of a dotted name. */
interface NamePair {
  left: TSESTree.Node;
  right: TSESTree.Node;
}

/**
 * The readonly collection type a name refers to, written bare or as
 * `globalThis.X`, or `null` when it is anything else.
 */
function readonlyTypeName(name: TSESTree.EntityName | TSESTree.Expression): string | null {
  if (name.type === "Identifier") {
    return READONLY_TYPE_NAMES.has(name.name) ? name.name : null;
  }
  let parts: NamePair | null = null;
  if (name.type === "TSQualifiedName") {
    parts = { left: name.left, right: name.right };
  } else if (name.type === "MemberExpression" && !name.computed) {
    parts = { left: name.object, right: name.property };
  }
  if (parts === null) {
    return null;
  }
  const { left, right } = parts;
  if (
    left.type === "Identifier" &&
    left.name === "globalThis" &&
    right.type === "Identifier" &&
    READONLY_TYPE_NAMES.has(right.name)
  ) {
    return right.name;
  }
  return null;
}

/**
 * `restricted-types` - the TypeScript `readonly` modifier and type operator,
 * and the `ReadonlyArray`, `ReadonlyMap` and `ReadonlySet` types, are banned.
 * Copied from memona-home's rule of the same name.
 */
export const restrictedTypesRule: ProjectRule = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow the readonly keyword and readonly collection types" },
    schema: [],
    messages: {
      readonly: "Do not use the readonly keyword.",
      readonlyType: "Do not use {{ name }}, use the mutable type.",
    },
  },
  create(context) {
    function checkModifier(node: ReadonlyCarrier): void {
      if (node.readonly) {
        context.report({ node, messageId: "readonly" });
      }
    }
    function checkHeritage(node: TSESTree.TSClassImplements | TSESTree.TSInterfaceHeritage): void {
      const name = readonlyTypeName(node.expression);
      if (name !== null) {
        context.report({ node, messageId: "readonlyType", data: { name } });
      }
    }
    return {
      PropertyDefinition: checkModifier,
      TSIndexSignature: checkModifier,
      TSParameterProperty: checkModifier,
      TSPropertySignature: checkModifier,
      TSTypeOperator(node: TSESTree.TSTypeOperator): void {
        if (node.operator === "readonly") {
          context.report({ node, messageId: "readonly" });
        }
      },
      TSTypeReference(node: TSESTree.TSTypeReference): void {
        const name = readonlyTypeName(node.typeName);
        if (name !== null) {
          context.report({ node, messageId: "readonlyType", data: { name } });
        }
      },
      TSInterfaceHeritage: checkHeritage,
      TSClassImplements: checkHeritage,
    };
  },
};
