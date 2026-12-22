# explicit-types/no-inline-string-literal-types

📝 Disallow quoted string literals in type annotations.

💼 This rule is enabled in the 🧱 `concrete` [config](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).

<!-- end auto-generated rule header -->

## Rule Details

String literal types written inside annotations make the accepted values hard to
find and review. Give those values a named alias, then use the alias in the
annotation. This rule concerns quoted string literals in annotations only.

- The rule reports quoted string literals at any depth in an annotation,
  including literals in unions, generic arguments, and indexed access types.
- A property, parameter, or indexed access key typed as exactly one string
  literal is allowed. One literal is a fixed tag or value, such as the `kind`
  of a discriminated union, not an enumeration worth naming. Naming it would
  need a one-member alias like `type LiveKind = "LIVE"`, which only repeats
  the value and which rules against useless aliases forbid.
- A union of two or more literals is still reported in every position, and so
  is a single literal anywhere else, such as a variable, a return type, or a
  generic argument.
- Named aliases can define quoted literal types and use quoted indexed access
  keys.
- Function types nested inside aliases still have parameter and return
  annotations, so quoted literals written in those annotations follow the same
  checks.
- Primitive `string` types, runtime strings, and template literal types are
  outside this rule.

Examples of **incorrect** code for this rule:

```ts
interface Live {
  kind: "LIVE" | "ENDED";
}

declare const status: "READY" | "PREPARING";
declare const selection: OtherStatus | "READY";
declare const result: Promise<"READY">;
declare const mode: Settings["mode" | "theme"];

function read(): "READY" {
  return "READY";
}
```

Examples of **correct** code for this rule:

```ts
type Status = "READY" | "PREPARING";
type LiveState = "LIVE" | "ENDED";
type Setting = Settings["mode" | "theme"];

interface Live {
  kind: LiveState;
}

declare const status: Status;
declare const selection: OtherStatus | Status;
declare const result: Promise<Status>;
declare const mode: Setting;

// One literal is a fixed tag or value, so it stays inline.
interface Ended {
  kind: "ENDED";
}

declare const options: { timeZone: "UTC" };
declare const element: HTMLElementTagNameMap["te-x"];

function open(status: "READY"): void {}
```

## When Not To Use It

If you prefer to keep literal values visible at each annotation, turn this
rule off.
