/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as configs_ai from "../configs/ai.js";
import type * as configs_rateLimiter from "../configs/rateLimiter.js";
import type * as lib_metadata_fetch from "../lib/metadata/fetch.js";
import type * as lib_metadata_parse from "../lib/metadata/parse.js";
import type * as lib_metadata_read from "../lib/metadata/read.js";
import type * as lib_metadata_sites_googleMaps from "../lib/metadata/sites/googleMaps.js";
import type * as lib_metadata_sites_googleShare from "../lib/metadata/sites/googleShare.js";
import type * as lib_metadata_sites_hackerNews from "../lib/metadata/sites/hackerNews.js";
import type * as lib_metadata_sites_index from "../lib/metadata/sites/index.js";
import type * as lib_metadata_sites_instagram from "../lib/metadata/sites/instagram.js";
import type * as lib_metadata_sites_npm from "../lib/metadata/sites/npm.js";
import type * as lib_metadata_sites_pinterest from "../lib/metadata/sites/pinterest.js";
import type * as lib_metadata_sites_reddit from "../lib/metadata/sites/reddit.js";
import type * as lib_metadata_sites_stackExchange from "../lib/metadata/sites/stackExchange.js";
import type * as lib_metadata_sites_types from "../lib/metadata/sites/types.js";
import type * as lib_metadata_sites_x from "../lib/metadata/sites/x.js";
import type * as lib_metadata_sites_youtube from "../lib/metadata/sites/youtube.js";
import type * as lib_metadata_url from "../lib/metadata/url.js";
import type * as lib_text from "../lib/text.js";
import type * as modules_link_ai from "../modules/link/ai.js";
import type * as modules_link_helpers from "../modules/link/helpers.js";
import type * as modules_link_mutations from "../modules/link/mutations.js";
import type * as modules_link_nodeActions from "../modules/link/nodeActions.js";
import type * as modules_link_queries from "../modules/link/queries.js";
import type * as modules_user_helpers from "../modules/user/helpers.js";
import type * as modules_user_mutations from "../modules/user/mutations.js";
import type * as modules_user_queries from "../modules/user/queries.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  "configs/ai": typeof configs_ai;
  "configs/rateLimiter": typeof configs_rateLimiter;
  "lib/metadata/fetch": typeof lib_metadata_fetch;
  "lib/metadata/parse": typeof lib_metadata_parse;
  "lib/metadata/read": typeof lib_metadata_read;
  "lib/metadata/sites/googleMaps": typeof lib_metadata_sites_googleMaps;
  "lib/metadata/sites/googleShare": typeof lib_metadata_sites_googleShare;
  "lib/metadata/sites/hackerNews": typeof lib_metadata_sites_hackerNews;
  "lib/metadata/sites/index": typeof lib_metadata_sites_index;
  "lib/metadata/sites/instagram": typeof lib_metadata_sites_instagram;
  "lib/metadata/sites/npm": typeof lib_metadata_sites_npm;
  "lib/metadata/sites/pinterest": typeof lib_metadata_sites_pinterest;
  "lib/metadata/sites/reddit": typeof lib_metadata_sites_reddit;
  "lib/metadata/sites/stackExchange": typeof lib_metadata_sites_stackExchange;
  "lib/metadata/sites/types": typeof lib_metadata_sites_types;
  "lib/metadata/sites/x": typeof lib_metadata_sites_x;
  "lib/metadata/sites/youtube": typeof lib_metadata_sites_youtube;
  "lib/metadata/url": typeof lib_metadata_url;
  "lib/text": typeof lib_text;
  "modules/link/ai": typeof modules_link_ai;
  "modules/link/helpers": typeof modules_link_helpers;
  "modules/link/mutations": typeof modules_link_mutations;
  "modules/link/nodeActions": typeof modules_link_nodeActions;
  "modules/link/queries": typeof modules_link_queries;
  "modules/user/helpers": typeof modules_user_helpers;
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
