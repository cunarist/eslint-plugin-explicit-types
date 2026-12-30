# explicit-types/no-inline-indexed-access-types

📝 Disallow indexed access types written inline instead of named.

💼 This rule is enabled in the 🧱 `concrete` [config](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).

<!-- end auto-generated rule header -->

## Rule Details

An indexed access type such as `Settings["mode"]` is reported wherever it is
written inline. The one allowed place is the body of a type alias, which gives
it a name.

Read inline, `HTMLElementTagNameMap["te-chart"]["variant"]` sends the reader to
two other declarations to learn what is accepted, and every use repeats the same
path. `ChartVariant` says it once.

- Every key is checked, `Settings["mode"]`, `Items[number]`, `Items[0]` and
  `T[K]` alike.
- Every position is checked, parameters, return types, variables, interface and
  class members, type arguments, `extends` clauses and generic constraints.
- An alias may hold the access at any depth of its body, as in
  `type Anchor = Popup["anchor"] | null`. A member annotation, a parameter
  annotation or a type parameter inside the alias is still reported, since the
  alias does not name it.
- An access inside another, such as `A["b"]["c"]` or `A[B["c"]]`, is reported
  once, as a whole.
- Aliases stay allowed because indexed access is the only way to name a member
  of a type someone else wrote. If the owner exports a name for it, import that
  name instead.
- Reading a value, `items[0]`, is not a type and is untouched.

Examples of **incorrect** code for this rule:

```ts
function draw(variant: HTMLElementTagNameMap["te-chart"]["variant"]): void {}

declare const row: Rows[number];
```

Examples of **correct** code for this rule:

```ts
type ChartVariant = HTMLElementTagNameMap["te-chart"]["variant"];
type Row = Rows[number];

function draw(variant: ChartVariant): void {}

declare const row: Row;
```

## When Not To Use It

If you are happy to read a member's type through its owner at each use, turn
this rule off.
