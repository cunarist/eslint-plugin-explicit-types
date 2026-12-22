import { testRule } from "#testing";

import { noInlineStringLiteralTypesRule } from "./no-inline-string-literal-types.ts";

testRule("no-inline-string-literal-types", noInlineStringLiteralTypesRule, {
  valid: [
    // Allows quoted literals in alias definitions.
    'type Status = "OPEN" | "CLOSED"; declare const status: Status;',
    'type Key = keyof Data; type Value = Data["status"]; declare const value: Value;',
    'type Value = Promise<"OPEN">;',

    // Allows primitive types, non-string literal types, and runtime strings.
    'const status = "OPEN"; function read(): string { return status; }',
    "declare const data: 0 | false | null;",

    // Allows template literal types and module specifiers.
    "declare const event: `on${string}`;",
    "declare const event: `OPEN`;",
    'declare const value: import("package").Value;',

    // Allows one literal as a property type, such as a union tag.
    'interface Live { kind: "LIVE" }',
    'declare const options: { timeZone: "UTC" };',
    'class Live { kind: "LIVE" = "LIVE"; }',
    'class Live { accessor kind: "LIVE" = "LIVE"; }',
    'abstract class Live { abstract kind: "LIVE"; }',

    // Allows one literal as a parameter type.
    'function read(status: "OPEN"): void {}',
    'function read(status: "OPEN" = "OPEN"): void {}',
    'class Reader { constructor(readonly status: "OPEN") {} }',
    'type Read = (status: "OPEN") => void;',
    'interface Reader { read(status: "OPEN"): void }',

    // Allows one literal as an indexed access key.
    'declare const element: HTMLElementTagNameMap["te-x"];',
    'declare const mode: Settings["mode"];',
  ],
  invalid: [
    // Rejects unions of literals in property and parameter types.
    {
      code: 'interface Live { kind: "A" | "B" }',
      errors: [{ messageId: "inlineStringLiteral" }, { messageId: "inlineStringLiteral" }],
    },
    {
      code: 'function read(status: "OPEN" | "CLOSED"): void {}',
      errors: [{ messageId: "inlineStringLiteral" }, { messageId: "inlineStringLiteral" }],
    },
    {
      code: "interface State { status: KnownStatus | '' }",
      errors: [{ messageId: "inlineStringLiteral" }],
    },

    // Rejects standalone and mixed literals in variable annotations.
    {
      code: 'declare const status: "OPEN";',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: "declare const status: KnownStatus | '';",
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: 'const [status]: "OPEN"[] = ["OPEN"];',
      errors: [{ messageId: "inlineStringLiteral" }],
    },

    // Rejects literals nested in generic arguments and indexed access types.
    {
      code: 'declare const status: Box<Promise<"OPEN">>;',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: 'interface State { status: Promise<"OPEN"> }',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: 'declare const status: LibType["one" | "two"];',
      errors: [{ messageId: "inlineStringLiteral" }, { messageId: "inlineStringLiteral" }],
    },
    {
      code: 'declare const status: LibType["inner"]["one" | "two"];',
      errors: [{ messageId: "inlineStringLiteral" }, { messageId: "inlineStringLiteral" }],
    },

    // Rejects quoted literals in return annotations.
    {
      code: 'function read(status: "OPEN"): "DONE" { return "DONE"; }',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: 'type Read = (status: "OPEN") => "DONE";',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
  ],
});
