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
- One literal as the whole index of an indexed access type is allowed, as in
  `HTMLElementTagNameMap["te-chart"]`. That key names a member of a map someone
  else wrote, not a value set of your own. A union of keys such as
  `Settings["mode" | "theme"]` is still reported. Writing the access inline at all
  is the concern of
  [`no-inline-indexed-access-types`](no-inline-indexed-access-types.md).
- Named aliases can define quoted literal types and use quoted indexed access
  keys.
- Function types nested inside aliases still have parameter and return
  annotations, so quoted literals written in those annotations are reported.
- Primitive `string` types, runtime strings, and template literal types are
  outside this rule.

Examples of **incorrect** code for this rule:

```ts
declare const status: "READY" | "PREPARING";
declare const selection: OtherStatus | "READY";
declare const result: Promise<"READY">;
declare const setting: Settings["mode" | "theme"];
```

Examples of **correct** code for this rule:

```ts
type Status = "READY" | "PREPARING";

declare const status: Status;
declare const selection: OtherStatus | Status;
declare const result: Promise<Status>;

// A key of a map someone else wrote needs no alias of its own.
type Mode = Settings["mode"];
type ChartElement = HTMLElementTagNameMap["te-chart"];
```

## When Not To Use It

If you prefer to keep literal values visible at each annotation, turn this
rule off.
