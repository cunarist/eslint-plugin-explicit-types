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

    // Allows one literal as an indexed access key, which names a key of a map
    // someone else wrote.
    'declare const element: HTMLElementTagNameMap["te-chart"];',
    'declare const mode: Settings["mode"];',
    'declare const status: LibType["inner"]["status"];',
    'function read(element: HTMLElementTagNameMap["te-chart"]): void {}',
  ],
  invalid: [
    // Rejects standalone and mixed string literal annotations.
    {
      code: 'interface State { status: "OPEN" }',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: "declare const status: KnownStatus | '';",
      errors: [{ messageId: "inlineStringLiteral" }],
    },

    // Rejects literals nested in generic arguments and indexed access types.
    {
      code: 'declare const status: Box<Promise<"OPEN">>;',
      errors: [{ messageId: "inlineStringLiteral" }],
    },
    {
      code: 'declare const status: LibType<"inner">["status"];',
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

    // Rejects quoted literals in parameter and return annotations.
    {
      code: 'function read(status: "OPEN"): "DONE" { return "DONE"; }',
      errors: [{ messageId: "inlineStringLiteral" }, { messageId: "inlineStringLiteral" }],
    },
    {
      code: 'type Read = (status: "OPEN") => "DONE";',
      errors: [{ messageId: "inlineStringLiteral" }, { messageId: "inlineStringLiteral" }],
    },
  ],
});
