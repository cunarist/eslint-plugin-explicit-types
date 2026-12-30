import { describe, expect, it } from "vite-plus/test";

import plugin from "#plugin";

const NAMESPACE = "explicit-types";

/**
 * Every published rule. Repo-only rules go in `scripts/project-lint.ts`.
 */
const PUBLISHED_RULES: string[] = [
  "no-conditional-types",
  "no-enum",
  "no-index-signatures",
  "no-inline-function-types",
  "no-inline-indexed-access-types",
  "no-inline-object-types",
  "no-inline-string-literal-types",
  "no-keyof",
  "no-mapped-types",
  "no-optional-null",
  "no-satisfies",
  "no-tuple-types",
  "no-type-assertion",
  "no-typeof-type",
  "no-undefined-type",
  "no-upper-snake-object-keys",
  "no-utility-types",
  "pascal-case-types",
  "require-return-type",
  "single-capital-type-params",
  "upper-snake-string-unions",
];

describe("plugin.rules", () => {
  it("holds exactly the published rules", () => {
    expect(Object.keys(plugin.rules ?? {}).toSorted()).toEqual(PUBLISHED_RULES);
  });
});

describe("plugin.configs.all", () => {
  it("turns on every rule in the plugin", () => {
    const ruleIds = Object.keys(plugin.rules ?? {}).map((id) => `${NAMESPACE}/${id}`);
    expect(Object.keys(plugin.configs.all.rules ?? {}).toSorted()).toEqual(ruleIds.toSorted());
  });

  it("equals the union of the three preset configs", () => {
    expect(plugin.configs.all.rules).toEqual({
      ...plugin.configs.concrete.rules,
      ...plugin.configs.naming.rules,
      ...plugin.configs.absence.rules,
    });
  });
});

describe("plugin.configs.concrete", () => {
  it("disallows quoted string literals in annotations", () => {
    expect(plugin.configs.concrete.rules).toHaveProperty(
      [`${NAMESPACE}/no-inline-string-literal-types`],
      "error",
    );
  });
});
