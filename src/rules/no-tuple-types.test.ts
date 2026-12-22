import { spanOf, testRule } from "#testing";

import { noTupleTypesRule } from "./no-tuple-types.ts";

const TUPLE = { messageId: "tupleType" };

const highlighted = "function f(pair: [number, string]): void {}";

testRule("no-tuple-types", noTupleTypesRule, {
  valid: [
    // allows named interfaces
    "interface Counter { value: number; increment: () => void }",
    "function f(counter: Counter): void {}",

    // allows arrays and unions
    "type Numbers = number[];",
    "type Items = Array<string>;",
    "type Either = string | number;",

    // ignores array values
    "const pair = [1, 2];",
    "const [a, b] = pair;",
  ],
  invalid: [
    // rejects a type alias
    { code: "type Pair = [number, string];", errors: [TUPLE] },

    // rejects annotations, parameters, and return types
    { code: "const pair: [number, string] = [1, 'a'];", errors: [TUPLE] },
    { code: "function f(): [number, () => void] { return [1, () => {}]; }", errors: [TUPLE] },

    // rejects a generic argument
    { code: "const m: Map<string, [number, number]> = new Map();", errors: [TUPLE] },

    // rejects empty, optional, rest, and named tuples
    { code: "type E = [];", errors: [TUPLE] },
    { code: "type O = [number, string?];", errors: [TUPLE] },
    { code: "type R = [string, ...number[]];", errors: [TUPLE] },
    { code: "type N = [first: number, second: string];", errors: [TUPLE] },

    // reports each nested tuple
    { code: "type Nested = [[number, number], string];", errors: [TUPLE, TUPLE] },

    // highlights the whole tuple
    { code: highlighted, errors: [{ ...TUPLE, ...spanOf(highlighted, "[number, string]") }] },
  ],
});
