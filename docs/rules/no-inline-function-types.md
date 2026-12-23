# explicit-types/no-inline-function-types

📝 Disallow function and constructor types written inline instead of named.

💼 This rule is enabled in the 🧱 `concrete` [config](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).

<!-- end auto-generated rule header -->

## Rule Details

A function type such as `(event: Event) => void` or a constructor type such as
`new () => Error` is reported wherever it is written inline in a type position,
including parameters, return types, variable and field annotations, interface
members, generic arguments, unions, and inside other types.

A signature written inline has no name. It cannot be imported, documented, or
pointed at, and every error message that mentions it prints it in full. Giving
it a name with a type alias fixes all of that. This is the same idea as
[`no-inline-object-types`](no-inline-object-types.md) and
[`no-tuple-types`](no-tuple-types.md).

- The one allowed place is a type alias whose whole body is the signature,
  `type Listener = (event: Event) => void;`, since that is how it gets a name.
- A signature nested inside such an alias, as a parameter or a return type, is
  still reported.
- Method signatures and call signatures, `on(listener: Listener): void` and
  `(value: number): string` in an interface, are not function types and are
  untouched.
- Function _values_ such as arrow functions are untouched. Only types are checked.
- There is no autofix, since the right name depends on what the signature means.

Examples of **incorrect** code for this rule:

```ts
function subscribe(listener: (event: Event) => void): void {}

class Button {
  onClick: (event: MouseEvent) => void = () => {};
}
```

Examples of **correct** code for this rule:

```ts
type Listener = (event: Event) => void;

function subscribe(listener: Listener): void {}

type ClickHandler = (event: MouseEvent) => void;

class Button {
  onClick: ClickHandler = () => {};
}
```

## When Not To Use It

If your codebase passes many one-off callbacks whose signature is clearer inline
than behind a name, or an API you do not own expects inline signatures in your
declarations, turn this rule off for those files in your own config.
