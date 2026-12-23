/**
 * Types shared by the `project` plugin's rules in `project-lint-*.ts`.
 *
 * @module
 */

import type { Position, RuleDefinition } from "@eslint/core";
import type { TSESTree } from "@typescript-eslint/types";

import type { ExplicitRuleTypes, ExplicitSourceCode } from "#helpers";

/** The comments in a file, in source order. */
type CommentsGetter = () => TSESTree.Comment[];

/** The line and column of an index into the source text. */
type LocFromIndex = (index: number) => Position;

/**
 * The published rules' source code, plus the comment list and the index to
 * position lookup both hosts provide.
 */
export interface ProjectSourceCode extends ExplicitSourceCode {
  getAllComments: CommentsGetter;
  getLocFromIndex: LocFromIndex;
}

/** The published rules' type parameters, with comments readable. */
export interface ProjectRuleTypes extends ExplicitRuleTypes {
  Code: ProjectSourceCode;
}

/** A repo-local rule, in ESLint's standard `create` form. */
export type ProjectRule = RuleDefinition<ProjectRuleTypes>;
