import { spanOf, testRule } from "#testing";

import { noInlineFunctionTypesRule } from "./no-inline-function-types.ts";

const INLINE = { messageId: "inlineFunctionType" };

const highlighted = "function on(listener: (event: Event) => void): void {}";

testRule("no-inline-function-types", noInlineFunctionTypesRule, {
  valid: [
    // allows a type alias whose whole body is the signature
    "type Listener = (event: Event) => void;",
    "type Factory = new (name: string) => Error;",
    "type Shape = abstract new () => object;",
    "type Mapper<T> = (value: T) => T;",
    "export type Handler = () => Promise<void>;",
    "declare type Callback = (error: Error | null) => void;",

    // allows a named signature wherever it is used
    "function on(listener: Listener): void {}",
    "class Emitter { listener: Listener = () => {}; }",

    // ignores method and call signatures
    "interface Emitter { on(listener: Listener): void; }",
    "interface Callable { (value: number): string; }",
    "interface Constructible { new (value: number): object; }",
    "type Callable = { (value: number): string };",

    // ignores function values
    "const add = (a: number, b: number): number => a + b;",
    "function greet(name: string): string { return name; }",
  ],
  invalid: [
    // rejects parameters and return types
    { code: "function make(): () => void { return () => {}; }", errors: [INLINE] },
    { code: "const f = (cb: () => void): void => cb();", errors: [INLINE] },

    // rejects variable and class field annotations
    { code: "let onClick: (event: Event) => void;", errors: [INLINE] },
    { code: "class Emitter { listener: (event: Event) => void = () => {}; }", errors: [INLINE] },

    // rejects interface property members
    { code: "interface Emitter { listener: (event: Event) => void; }", errors: [INLINE] },

    // rejects generic arguments, unions, and arrays
    { code: "const handlers: Map<string, () => void> = new Map();", errors: [INLINE] },
    { code: "type Maybe = (() => void) | null;", errors: [INLINE] },
    { code: "type Handlers = Array<() => void>;", errors: [INLINE] },
    { code: "type Handlers = (() => void)[];", errors: [INLINE] },

    // rejects type parameter constraints and defaults, and intersections
    {
      code: "function run<T extends () => void = () => void>(task: T): void {}",
      errors: [INLINE, INLINE],
    },
    { code: "type Both = Listener & (() => void);", errors: [INLINE] },

    // rejects constructor types
    {
      code: "function build(ctor: new () => object): object { return new ctor(); }",
      errors: [INLINE],
    },
    { code: "let shape: abstract new () => object;", errors: [INLINE] },

    // reports nested signatures inside an allowed alias
    { code: "type Subscribe = (listener: (event: Event) => void) => void;", errors: [INLINE] },
    { code: "type Curried = (a: number) => (b: number) => number;", errors: [INLINE] },

    // reports each signature in a nested type
    { code: "let f: (cb: () => void) => void;", errors: [INLINE, INLINE] },

    // highlights the whole signature
    {
      code: highlighted,
      errors: [{ ...INLINE, ...spanOf(highlighted, "(event: Event) => void") }],
    },
  ],
});
