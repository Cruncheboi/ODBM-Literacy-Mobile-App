import { ServerFeedResponse } from "@/definitions/api";

export const flattenFeedResponse = <T>(pages?: ServerFeedResponse<T>[]) =>
  pages?.flatMap((page) => page?.data ?? []) ?? [];

export const extractHasMore = <T>(pages?: ServerFeedResponse<T>[]) =>
  pages && pages.length > 0
    ? (pages[pages.length - 1]?.hasMore ?? false)
    : false;
