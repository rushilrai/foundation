/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as assets_resumeTemplateData from "../assets/resumeTemplateData.js";
import type * as auth from "../auth.js";
import type * as configs_ai from "../configs/ai.js";
import type * as configs_rateLimiter from "../configs/rateLimiter.js";
import type * as modules_common_cloudconvert from "../modules/common/cloudconvert.js";
import type * as modules_common_resumeData from "../modules/common/resumeData.js";
import type * as modules_patch_docxTemplate from "../modules/patch/docxTemplate.js";
import type * as modules_patch_helpers from "../modules/patch/helpers.js";
import type * as modules_patch_mutations from "../modules/patch/mutations.js";
import type * as modules_patch_nodeActions from "../modules/patch/nodeActions.js";
import type * as modules_patch_queries from "../modules/patch/queries.js";
import type * as modules_patch_validation from "../modules/patch/validation.js";
import type * as modules_resume_docxText from "../modules/resume/docxText.js";
import type * as modules_resume_helpers from "../modules/resume/helpers.js";
import type * as modules_resume_mutations from "../modules/resume/mutations.js";
import type * as modules_resume_nodeActions from "../modules/resume/nodeActions.js";
import type * as modules_resume_queries from "../modules/resume/queries.js";
import type * as modules_user_mutations from "../modules/user/mutations.js";
import type * as modules_user_queries from "../modules/user/queries.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "assets/resumeTemplateData": typeof assets_resumeTemplateData;
  auth: typeof auth;
  "configs/ai": typeof configs_ai;
  "configs/rateLimiter": typeof configs_rateLimiter;
  "modules/common/cloudconvert": typeof modules_common_cloudconvert;
  "modules/common/resumeData": typeof modules_common_resumeData;
  "modules/patch/docxTemplate": typeof modules_patch_docxTemplate;
  "modules/patch/helpers": typeof modules_patch_helpers;
  "modules/patch/mutations": typeof modules_patch_mutations;
  "modules/patch/nodeActions": typeof modules_patch_nodeActions;
  "modules/patch/queries": typeof modules_patch_queries;
  "modules/patch/validation": typeof modules_patch_validation;
  "modules/resume/docxText": typeof modules_resume_docxText;
  "modules/resume/helpers": typeof modules_resume_helpers;
  "modules/resume/mutations": typeof modules_resume_mutations;
  "modules/resume/nodeActions": typeof modules_resume_nodeActions;
  "modules/resume/queries": typeof modules_resume_queries;
  "modules/user/mutations": typeof modules_user_mutations;
  "modules/user/queries": typeof modules_user_queries;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authEmail: import("@convex-dev/auth/components/email/_generated/component.js").ComponentApi<"authEmail">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
