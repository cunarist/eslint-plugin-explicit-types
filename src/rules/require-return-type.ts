import type { RuleVisitor, ViolationReport } from "@eslint/core";
import type { TSESTree } from "@typescript-eslint/types";

import { docsUrl, type ExplicitRule } from "#helpers";

/** Method kinds TypeScript forbids a return type on. */
const UNANNOTATABLE_METHOD_KINDS: Set<string> = new Set<string>(["constructor", "set"]);

/** A function-like node that may carry a `returnType`. */
type FunctionNode = TSESTree.FunctionLike;

/**
 * Whether this function is named rather than passed inline. A callback's type
 * is fixed by the signature it is handed to; only bound and declared functions
 * state a contract of their own.
 */
function isNamed(node: FunctionNode): boolean {
  const parent = node.parent;
  if (parent.type === "VariableDeclarator") {
    return true;
  }
  if (parent.type === "MethodDefinition" || parent.type === "TSAbstractMethodDefinition") {
    return !UNANNOTATABLE_METHOD_KINDS.has(parent.kind);
  }
  return false;
}

/**
 * Whether TypeScript infers `void` for this function when it returns no value.
 * Declarations and class methods do even when their end is unreachable;
 * function expressions and arrows infer `never` then, and accessors are left
 * out, so a `void` annotation there could change the type.
 */
function infersVoid(node: FunctionNode): boolean {
  if (node.type === "FunctionDeclaration") {
    return true;
  }
  const parent = node.parent;
  return parent.type === "MethodDefinition" && parent.kind === "method";
}

/** A function being walked, and whether a `return` in it hands back a value. */
interface FunctionFrame {
  node: FunctionNode;
  missing: boolean;
  returnsValue: boolean;
}

/**
 * Where `: void` would go in `source` - just after the parameter list's `)` -
 * if the function returns no value and TypeScript would infer `void` for it.
 */
function voidAnnotationOffset(source: string, frame: FunctionFrame): number | null {
  const { node } = frame;
  const body = node.body;
  if (
    frame.returnsValue ||
    node.generator ||
    body?.type !== "BlockStatement" ||
    !infersVoid(node)
  ) {
    return null;
  }
  const offset = source.slice(0, body.range[0]).trimEnd().length;
  return source[offset - 1] === ")" ? offset : null;
}

/**
 * The report on a function left without a return type. When it would infer
 * `void`, fix it by writing that out: the annotation is exactly the type
 * TypeScript already gives the function, so no caller can tell.
 */
function missingReport(source: string, frame: FunctionFrame): ViolationReport<TSESTree.Node> {
  const { node } = frame;
  const offset = voidAnnotationOffset(source, frame);
  const annotation = node.async ? ": Promise<void>" : ": void";
  return {
    node: node.id ?? node,
    messageId: "function",
    ...(offset === null
      ? {}
      : { fix: (fixer) => fixer.insertTextAfterRange([offset, offset], annotation) }),
  };
}

/** Called on leaving a function, to pop its frame. */
type LeaveFunction = () => void;

/**
 * The visitors that keep `frames` in step with the function being walked:
 * push a frame on entering one, mark it on a `return` with a value, and call
 * `leave` on the way out, which pops it.
 */
function frameVisitors(frames: FunctionFrame[], leave: LeaveFunction): RuleVisitor {
  function enter(node: FunctionNode, always: boolean): void {
    const missing = (always || isNamed(node)) && !node.returnType;
    frames.push({ node, missing, returnsValue: false });
  }

  return {
    FunctionDeclaration(node: TSESTree.FunctionDeclaration): void {
      enter(node, true);
    },
    "FunctionDeclaration:exit"(): void {
      leave();
    },
    TSDeclareFunction(node: TSESTree.TSDeclareFunction): void {
      enter(node, true);
    },
    "TSDeclareFunction:exit"(): void {
      leave();
    },
    FunctionExpression(node: TSESTree.FunctionExpression): void {
      enter(node, false);
    },
    "FunctionExpression:exit"(): void {
      leave();
    },
    TSEmptyBodyFunctionExpression(node: TSESTree.TSEmptyBodyFunctionExpression): void {
      enter(node, false);
    },
    "TSEmptyBodyFunctionExpression:exit"(): void {
      leave();
    },
    ArrowFunctionExpression(node: TSESTree.ArrowFunctionExpression): void {
      enter(node, false);
    },
    "ArrowFunctionExpression:exit"(): void {
      leave();
    },
    ReturnStatement(node: TSESTree.ReturnStatement): void {
      const frame = frames.at(-1);
      if (frame !== undefined && node.argument !== null) {
        frame.returnsValue = true;
      }
    },
  };
}

/**
 * `require-return-type` - requires a named function to declare its return type.
 *
 * Without one, the only way to learn what a function gives back is to read its
 * body to the end, including every branch. Callbacks are exempt: their type
 * comes from the parameter they are passed to, so writing it again adds noise
 * rather than information.
 */
export const requireReturnTypeRule: ExplicitRule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require explicit return types on named functions",
      url: docsUrl("require-return-type"),
    },
    fixable: "code",
    schema: [],
    messages: {
      function: "Missing return type on function.",
      methodSignature: "Missing return type on method signature.",
    },
  },
  create(context) {
    const frames: FunctionFrame[] = [];
    const code = context.sourceCode;
    const source = "text" in code ? code.text : "";

    function leave(): void {
      const frame = frames.pop();
      if (frame !== undefined && frame.missing) {
        context.report(missingReport(source, frame));
      }
    }

    return {
      ...frameVisitors(frames, leave),
      TSMethodSignature(node: TSESTree.TSMethodSignature): void {
        if (node.returnType) {
          return;
        }
        context.report({ node: node.key, messageId: "methodSignature" });
      },
    };
  },
};
