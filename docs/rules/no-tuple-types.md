# explicit-types/no-tuple-types

📝 Disallow tuple types, whose fields have no names.

💼 This rule is enabled in the 🧱 `concrete` [config](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).

<!-- end auto-generated rule header -->

## Rule Details

A tuple type such as `[number, string]` is reported wherever it appears in a
type position, including type aliases, annotations, parameters, return types,
generic arguments, and inside other types.

Tuple fields have no names, so what each one means is unclear at every use
site. A reader of `result[0]` and `result[1]` has to go find the declaration to
learn what they hold, and swapping two of the same type goes unnoticed. An
interface with named fields says it once, and callers destructure by name.

Tuples are also a loophole around
[`no-inline-object-types`](no-inline-object-types.md), since `[number, () => void]`
is an unnamed shape in all but syntax.

- Every tuple form is reported: empty, optional, rest, and labeled elements.
- A nested tuple is reported once per tuple.
- Arrays such as `number[]` and `Array<string>` are untouched.
- Array _values_ and array destructuring are untouched. Only types are checked.
- There is no autofix, since the right field names depend on what the values mean.

Examples of **incorrect** code for this rule:

```ts
function useCounter(): [number, () => void] {
  return [0, () => {}];
}

const [value, increment] = useCounter();
```

Examples of **correct** code for this rule:

```ts
interface Counter {
  value: number;
  increment: () => void;
}

function useCounter(): Counter {
  return { value: 0, increment: () => {} };
}

const { value, increment } = useCounter();
```

## When Not To Use It

If an API you do not own returns tuples, or a fixed-length pair is clearer than
a named shape in your codebase, turn this rule off for those files in your own
config.
