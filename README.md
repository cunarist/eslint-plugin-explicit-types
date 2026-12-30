# eslint-plugin-explicit-types

You hover over `Omit<Pick<Article, "id" | "title" | "body">, "body">` and still
have no idea what it is. Someone adds an early `return null`; the diff shows one
line, and the review shows nothing.

This plugin for [ESLint](https://eslint.org) and
[Oxlint](https://oxc.rs/docs/guide/usage/linter) asks for types written out,
not derived. The shape is readable right where it is used, and with the return
type on the page, a new `return null` either shows up in the signature or fails
to compile at the function itself, not in some caller three files away.

```ts
// Before: the reader runs the compiler in their head
type Preview = Omit<Pick<Article, "id" | "title" | "body">, "body">;
function findArticle(id: string) {
  return articles.get(id) ?? null;
}

// After: no compiler required to read this
interface Preview {
  id: string;
  title: string;
}
function findArticle(id: string): Article | null {
  return articles.get(id) ?? null;
}
```

## Install

```sh
vp add -D eslint-plugin-explicit-types
```

Requires Node.js 22.18+.

## Usage

ESLint 9+ flat config, with
[typescript-eslint](https://typescript-eslint.io)'s parser (a `.ts` config
needs [jiti](https://github.com/unjs/jiti)):

```sh
vp add -D eslint typescript-eslint jiti eslint-plugin-explicit-types
```

```ts
// eslint.config.ts
import plugin from "eslint-plugin-explicit-types";
import { parser } from "typescript-eslint";

export default [{ files: ["**/*.ts"], languageOptions: { parser } }, plugin.configs.concrete];
```

Oxlint, through [Vite+](https://viteplus.dev):

```ts
// vite.config.ts
import plugin from "eslint-plugin-explicit-types";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    jsPlugins: ["eslint-plugin-explicit-types"],
    rules: plugin.configs.concrete.rules,
  },
});
```

`concrete` is the core. `naming` and `absence` are stricter house styles; add
them the same way if you like them.

Rule ids use the `explicit-types/` prefix, e.g. `explicit-types/no-keyof`.
No rule takes options.

## Configs and rules

Each config turns its rules on as `"error"`. Mix them freely.

| Config     | Idea                                                           |
| :--------- | :------------------------------------------------------------- |
| `concrete` | Shapes you can read, not `Omit<Pick<...>>` puzzles to solve.   |
| `naming`   | Names carry the contract, e.g. string unions instead of enums. |
| `absence`  | One way to say "missing": `?` or `\| null`, never both.        |
| `all`      | Every rule, including ones added in later releases.            |

<!-- prettier-ignore-start -->
<!-- begin auto-generated rules list -->

💼 [Configurations](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules) enabled in.\
🫙 Set in the `absence` [configuration](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).\
🧱 Set in the `concrete` [configuration](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).\
🔤 Set in the `naming` [configuration](https://github.com/cunarist/eslint-plugin-explicit-types#configs-and-rules).\
🔧 Automatically fixable by the [`--fix` CLI option](https://eslint.org/docs/user-guide/command-line-interface#--fix).\
💡 Manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

| Name                                                                           | Description                                                               | 💼 | 🔧 | 💡 |
| :----------------------------------------------------------------------------- | :------------------------------------------------------------------------ | :- | :- | :- |
| [no-conditional-types](docs/rules/no-conditional-types.md)                     | Disallow conditional types and the `infer` keyword                        | 🧱 |    |    |
| [no-enum](docs/rules/no-enum.md)                                               | Disallow `enum` declarations                                              | 🔤 | 🔧 | 💡 |
| [no-index-signatures](docs/rules/no-index-signatures.md)                       | Disallow index signatures                                                 | 🧱 |    |    |
| [no-inline-function-types](docs/rules/no-inline-function-types.md)             | Disallow function and constructor types written inline instead of named   | 🧱 |    |    |
| [no-inline-indexed-access-types](docs/rules/no-inline-indexed-access-types.md) | Disallow indexed access types written inline instead of named             | 🧱 |    |    |
| [no-inline-object-types](docs/rules/no-inline-object-types.md)                 | Disallow inline object type literals                                      | 🧱 |    | 💡 |
| [no-inline-string-literal-types](docs/rules/no-inline-string-literal-types.md) | Disallow quoted string literals in type annotations                       | 🧱 |    |    |
| [no-keyof](docs/rules/no-keyof.md)                                             | Disallow the `keyof` type operator                                        | 🧱 |    |    |
| [no-mapped-types](docs/rules/no-mapped-types.md)                               | Disallow mapped types                                                     | 🧱 |    | 💡 |
| [no-optional-null](docs/rules/no-optional-null.md)                             | Disallow combining an optional `?` with `\| null`                         | 🫙 |    | 💡 |
| [no-satisfies](docs/rules/no-satisfies.md)                                     | Disallow the `satisfies` operator                                         | 🧱 |    |    |
| [no-tuple-types](docs/rules/no-tuple-types.md)                                 | Disallow tuple types, whose fields have no names                          | 🧱 |    |    |
| [no-type-assertion](docs/rules/no-type-assertion.md)                           | Disallow type assertions other than `as const`                            | 🧱 |    |    |
| [no-typeof-type](docs/rules/no-typeof-type.md)                                 | Disallow `typeof` in type positions                                       | 🧱 |    |    |
| [no-undefined-type](docs/rules/no-undefined-type.md)                           | Disallow the `undefined` keyword in type positions                        | 🫙 | 🔧 | 💡 |
| [no-upper-snake-object-keys](docs/rules/no-upper-snake-object-keys.md)         | Disallow UPPER_SNAKE_CASE object keys and type members                    | 🔤 |    |    |
| [no-utility-types](docs/rules/no-utility-types.md)                             | Disallow the built-in TypeScript utility types                            | 🧱 | 🔧 |    |
| [pascal-case-types](docs/rules/pascal-case-types.md)                           | Enforce PascalCase names for classes, interfaces, type aliases, and enums | 🔤 | 🔧 | 💡 |
| [require-return-type](docs/rules/require-return-type.md)                       | Require explicit return types on named functions                          | 🧱 | 🔧 |    |
| [single-capital-type-params](docs/rules/single-capital-type-params.md)         | Require type parameters to be named with a single capital letter          | 🔤 |    | 💡 |
| [upper-snake-string-unions](docs/rules/upper-snake-string-unions.md)           | Enforce UPPER_SNAKE_CASE for string literal types, in unions or alone     | 🔤 |    | 💡 |

<!-- end auto-generated rules list -->
<!-- prettier-ignore-end -->

## License

MIT
