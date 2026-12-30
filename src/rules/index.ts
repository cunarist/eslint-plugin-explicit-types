/**
 * Every rule in the plugin, one file each, registered here by rule id. Which
 * configs turn a rule on is decided in `src/plugin/index.ts`, not here, because
 * a rule can belong to more than one config.
 */

import type { ExplicitRule } from "#helpers";

import { noConditionalTypesRule } from "./no-conditional-types.ts";
import { noEnumRule } from "./no-enum.ts";
import { noIndexSignaturesRule } from "./no-index-signatures.ts";
import { noInlineFunctionTypesRule } from "./no-inline-function-types.ts";
import { noInlineIndexedAccessTypesRule } from "./no-inline-indexed-access-types.ts";
import { noInlineObjectTypesRule } from "./no-inline-object-types.ts";
import { noInlineStringLiteralTypesRule } from "./no-inline-string-literal-types.ts";
import { noKeyofRule } from "./no-keyof.ts";
import { noMappedTypesRule } from "./no-mapped-types.ts";
import { noOptionalNullRule } from "./no-optional-null.ts";
import { noSatisfiesRule } from "./no-satisfies.ts";
import { noTypeAssertionRule } from "./no-type-assertion.ts";
import { noTupleTypesRule } from "./no-tuple-types.ts";
import { noTypeofTypeRule } from "./no-typeof-type.ts";
import { noUndefinedTypeRule } from "./no-undefined-type.ts";
import { noUpperSnakeObjectKeysRule } from "./no-upper-snake-object-keys.ts";
import { noUtilityTypesRule } from "./no-utility-types.ts";
import { pascalCaseTypesRule } from "./pascal-case-types.ts";
import { requireReturnTypeRule } from "./require-return-type.ts";
import { singleCapitalTypeParamsRule } from "./single-capital-type-params.ts";
import { upperSnakeStringUnionsRule } from "./upper-snake-string-unions.ts";

/**
 * Every rule, keyed by rule id, in alphabetical order.
 *
 * A `Map` rather than an object literal: a rule record is a lookup keyed by
 * rule id, so the ids belong in value position. This is
 * `no-upper-snake-object-keys` applied to itself.
 */
export const rules = new Map<string, ExplicitRule>([
  ["no-conditional-types", noConditionalTypesRule],
  ["no-enum", noEnumRule],
  ["no-index-signatures", noIndexSignaturesRule],
  ["no-inline-function-types", noInlineFunctionTypesRule],
  ["no-inline-indexed-access-types", noInlineIndexedAccessTypesRule],
  ["no-inline-object-types", noInlineObjectTypesRule],
  ["no-inline-string-literal-types", noInlineStringLiteralTypesRule],
  ["no-keyof", noKeyofRule],
  ["no-mapped-types", noMappedTypesRule],
  ["no-optional-null", noOptionalNullRule],
  ["no-satisfies", noSatisfiesRule],
  ["no-type-assertion", noTypeAssertionRule],
  ["no-tuple-types", noTupleTypesRule],
  ["no-typeof-type", noTypeofTypeRule],
  ["no-undefined-type", noUndefinedTypeRule],
  ["no-upper-snake-object-keys", noUpperSnakeObjectKeysRule],
  ["no-utility-types", noUtilityTypesRule],
  ["pascal-case-types", pascalCaseTypesRule],
  ["require-return-type", requireReturnTypeRule],
  ["single-capital-type-params", singleCapitalTypeParamsRule],
  ["upper-snake-string-unions", upperSnakeStringUnionsRule],
]);
