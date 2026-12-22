# explicit-types/upper-snake-string-unions

📝 Enforce UPPER_SNAKE_CASE for string literal types, in unions or alone.

💼 This rule is enabled in the 🔤 `naming` [config](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

## Rule Details

Every string literal type must match `/^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/`,
whether it is a member of a union or stands alone.

A string union is an enumeration written in the type system, and its members are
protocol tokens: they get compared, switched on, and stored. Written as
`"in progress"` or `"inProgress"` they read like display text, and that is
exactly how they start being used — someone renders the value in a UI, someone
else translates it, and now a wire token cannot change without breaking the
screen. Casing them like constants keeps the distinction visible at every use
site: an UPPER_SNAKE token is obviously an identifier to be mapped to text, not
text itself. It also removes the class of bug where `"inprogress"` and
`"inProgress"` are separate members nobody notices, since the casing rule leaves
one spelling available per token.

This rule is the other half of [`no-enum`](no-enum.md). That rule removes the
`enum` construct; this one governs the string union that replaces it, so the
replacement keeps the constant-like naming an enum member had.

- Single literals are checked too, in a type alias (`type LiveKind = "LIVE"`),
  a property or parameter annotation, a return type, a generic argument, or a
  conditional type. A discriminant tag such as `kind: "LIVE"` is one value of an
  enumeration split across variants, so it is the same protocol token as a
  union member and gets the same casing.
- One literal as the whole index of an indexed access type is not checked, as
  in `HTMLElementTagNameMap["te-chart"]`. It names a key of a map someone else
  wrote. The module name of an import type, `import("some-package")`, is not
  checked either, and neither are import or export specifiers and module names,
  which are not literal types.
- Non-string union members are ignored: numeric literals, `null`, booleans, type
  references, and object types pass through untouched, so
  `type Id = "USER_ID" | number;` is clean.
- A mixed union reports once per offending string member, not once per
  declaration. The suggested rewrite is left out when another member of the
  same union already has that spelling.
- Digits are allowed inside a segment — `HTTP2` and `LEVEL_3` pass — but a
  segment may not be empty, so a leading, trailing, or doubled underscore fires.
- The rule also checks literals in annotations. To require named aliases for
  those literals, enable [`no-inline-string-literal-types`](no-inline-string-literal-types.md).

Examples of **incorrect** code for this rule:

```ts
type Status = "pending" | "in progress" | "Done";
type LiveKind = "live";

interface Ended {
  kind: "ended";
}

function open(mode: "readOnly"): void {}
```

Examples of **correct** code for this rule:

```ts
type Status = "PENDING" | "IN_PROGRESS" | "DONE";
type LiveKind = "LIVE";

interface Ended {
  kind: "ENDED";
}

function open(mode: "READ_ONLY"): void {}

// A key of a map someone else wrote is not a token of yours.
declare const element: HTMLElementTagNameMap["te-chart"];
```

## When Not To Use It

If a literal type holds string values fixed by something outside your code — an
external API or format whose tokens are not UPPER_SNAKE_CASE — this rule will
report them. Turn it off where those values are not yours to name.
