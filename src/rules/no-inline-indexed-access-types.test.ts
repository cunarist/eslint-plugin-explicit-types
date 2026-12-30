import { spanOf, testRule } from "#testing";

import { noInlineIndexedAccessTypesRule } from "./no-inline-indexed-access-types.ts";

const INLINE = { messageId: "inlineIndexedAccessType" };

const chain = 'declare const variant: HTMLElementTagNameMap["te-chart"]["variant"];';

testRule("no-inline-indexed-access-types", noInlineIndexedAccessTypesRule, {
  valid: [
    // allows a type alias to hold the access, by any kind of key
    'type Mode = Settings["mode"]; declare const mode: Mode;',
    "type Item = Items[number];",
    "type Value<T, K extends string> = T[K];",
    'type Variant = HTMLElementTagNameMap["te-chart"]["variant"];',
    'export type Modes = Settings["mode" | "theme"];',

    // allows it at any depth of the alias body
    'type Anchor = Popup["anchor"] | null;',
    'type Modes = Set<Settings["mode"]>;',
    'type Modes = Settings["mode"][];',

    // allows it in a mapped or conditional alias body
    'type Flags = { [K in Settings["mode"]]: boolean };',
    'type Pick<T> = T extends Settings["mode"] ? Settings["theme"] : null;',

    // ignores array types, tuples and other type references
    "declare const items: Item[];",
    "declare const items: Array<Item>;",
    "declare const pair: [Item, number];",

    // ignores indexing a value
    'const mode = settings["mode"]; const first = items[0];',
  ],
  invalid: [
    // rejects a string key, a number key and a type key
    { code: 'declare const mode: Settings["mode"];', errors: [INLINE] },
    { code: "declare const item: Items[number];", errors: [INLINE] },
    { code: "declare const item: Items[0];", errors: [INLINE] },
    { code: "function read<T, K extends string>(source: T): T[K] {}", errors: [INLINE] },

    // rejects a union of keys once
    { code: 'declare const mode: Settings["mode" | "theme"];', errors: [INLINE] },

    // rejects every annotated position
    { code: 'function f(mode: Settings["mode"]): void {}', errors: [INLINE] },
    { code: 'function f(): Settings["mode"] {}', errors: [INLINE] },
    { code: 'interface Props { mode: Settings["mode"] }', errors: [INLINE] },
    { code: 'class A { mode: Settings["mode"]; }', errors: [INLINE] },

    // rejects it nested in a larger annotation
    { code: 'declare const mode: Settings["mode"] | null;', errors: [INLINE] },
    { code: 'declare const modes: Array<Settings["mode"]>;', errors: [INLINE] },
    { code: 'declare const modes: Settings["mode"][];', errors: [INLINE] },

    // rejects type arguments and constraints outside an alias body
    { code: 'const modes = new Set<Settings["mode"]>();', errors: [INLINE] },
    { code: 'class A extends B<Settings["mode"]> {}', errors: [INLINE] },
    { code: 'interface A extends B<Settings["mode"]> {}', errors: [INLINE] },
    { code: 'function f<T extends Settings["mode"]>(mode: T): void {}', errors: [INLINE] },
    { code: 'type Box<T extends Settings["mode"]> = Set<T>;', errors: [INLINE] },

    // rejects type parameters inside an alias body, which the alias does not name
    { code: 'type Read = <T extends Settings["mode"]>(mode: T) => void;', errors: [INLINE] },
    { code: 'type Props = { read<T = Settings["mode"]>(mode: T): void };', errors: [INLINE] },

    // rejects accessor fields, assertions, satisfies and type predicates
    { code: 'class A { accessor mode: Settings["mode"] = "DARK"; }', errors: [INLINE] },
    { code: 'const mode = value as Settings["mode"];', errors: [INLINE] },
    { code: 'const mode = value satisfies Settings["mode"];', errors: [INLINE] },
    { code: 'function f(value: string): value is Settings["mode"] {}', errors: [INLINE] },

    // rejects annotations inside an alias body, which the alias does not name
    { code: 'type Read = (mode: Settings["mode"]) => void;', errors: [INLINE] },
    { code: 'type Props = { mode: Settings["mode"] };', errors: [INLINE] },

    // rejects an alias declared elsewhere in the same function
    {
      code: 'function f(): void { type Mode = Settings["mode"]; let mode: Settings["mode"]; }',
      errors: [INLINE],
    },

    // reports a chain or a nested key once, highlighting the whole access
    {
      code: chain,
      errors: [{ ...INLINE, ...spanOf(chain, 'HTMLElementTagNameMap["te-chart"]["variant"]') }],
    },
    { code: 'declare const item: Items[Keys["first"]];', errors: [INLINE] },
    { code: 'declare const item: Items[Keys["first"] | "second"];', errors: [INLINE] },
    { code: 'declare const mode: Box<Settings["mode"]>["value"];', errors: [INLINE] },
  ],
});
