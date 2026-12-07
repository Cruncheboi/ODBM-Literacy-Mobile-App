import { MasterPostRecord, Post, PostType } from "@/definitions/posts";
import { databaseApi } from "../databaseApi";
import { InitializeImageInfo } from "@/definitions/media";
import {
  KeysetCursor,
  PostTypeFilterProps,
  ServerFeedResponse,
} from "@/definitions/api";
import keysToCamel from "@/utility_functions/keysToCamel";

export type PresignedAsset = {
  imageId: number;
  uploadUrl: string;
};

const postsApi = databaseApi.injectEndpoints({
  endpoints: (builder) => ({
    initializePost: builder.mutation<
      {
        postId: number;
        presignedAssets: PresignedAsset[];
      },
      Pick<MasterPostRecord, "postType" | "title" | "body"> & {
        youtubeUrl?: string | null;
        contentInfo: InitializeImageInfo[];
      }
    >({
      query: (body) => ({
        url: "posts/initialize",
        method: "POST",
        body,
      }),
    }),
    activatePost: builder.mutation<
      { message: string },
      Pick<MasterPostRecord, "postType" | "postId"> & {
        successfulImageIds: number[];
      }
    >({
      query: ({ postId, ...body }) => ({
        url: `posts/${postId}/activate`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, arg) =>
        arg.postType === "event" ? ["Events"] : ["Testimonies"],
    }),
    deletePost: builder.mutation<
      { message: string },
      Pick<MasterPostRecord, "postType" | "postId">
    >({
      query: ({ postId }) => ({
        url: `posts/${postId}/delete`,
        method: "PUT",
      }),
      invalidatesTags: (result, error, arg) => {
        const singlePostTag = { type: "Post" as const, id: arg.postId };
        return arg.postType === "event"
          ? ["Events", singlePostTag]
          : ["Testimonies", singlePostTag];
      },
    }),
    updatePost: builder.mutation<
      { message: string },
      Pick<MasterPostRecord, "postType" | "postId" | "title" | "body"> & {
        youtubeUrl?: string | null;
        imagesToDelete?: number[];
        successfulNewImageIds?: number[];
        orderedImageIds?: number[];
      }
    >({
      query: ({ postId, postType, ...body }) => ({
        url: `posts/${postId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, arg) => {
        const singlePostTag = { type: "Post" as const, id: arg.postId };
        return arg.postType === "event"
          ? ["Events", singlePostTag]
          : ["Testimonies", singlePostTag];
      },
    }),
    presignEditPostImages: builder.mutation<
      { presignedAssets: PresignedAsset[] },
      Pick<MasterPostRecord, "postId"> & {
        contentInfo: InitializeImageInfo[];
        imagesToDeleteCount?: number;
      }
    >({
      query: ({ postId, ...body }) => ({
        url: `posts/${postId}/images/presign`,
        method: "POST",
        body,
      }),
    }),
    getUserPostsFeed: builder.infiniteQuery<
      ServerFeedResponse<Post>,
      PostTypeFilterProps,
      KeysetCursor | null
    >({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: (lastPage) => {
          const { data, hasMore } = lastPage;
          if (data && data.length > 0 && hasMore) {
            const { postId, timestamp } = data[data.length - 1];
            return { lastId: postId, lastTimestamp: timestamp };
          }
        },
      },
      query: ({ queryArg, pageParam }) => {
        let url = `posts/me?postTypeFilter=${queryArg.postTypeFilter}`;

        if (pageParam) {
          const { lastId, lastTimestamp } = pageParam;

          if (lastTimestamp && lastId) {
            url += `&lastTimestamp=${encodeURIComponent(lastTimestamp)}&lastId=${lastId}`;
          }
          return url;
        }

        return url;
      },
      providesTags: (result, error, queryArg) => {
        const { postTypeFilter } = queryArg;
        if (postTypeFilter === "all") {
          return [
            { type: "Testimonies" as const, id: "me" },
            { type: "Events" as const, id: "me" },
          ];
        } else if (postTypeFilter === "testimony") {
          return [{ type: "Testimonies" as const, id: "me" }];
        } else {
          return [{ type: "Events" as const, id: "me" }];
        }
      },
      transformResponse: (res: ServerFeedResponse<Post>) => {
        const { hasMore, data } = res;
        const camelCasedData = keysToCamel(data) as Post[];

        return {
          hasMore,
          data: camelCasedData.map((post) => ({
            ...post,
          })),
        };
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useInitializePostMutation,
  useActivatePostMutation,
  useDeletePostMutation,
  useUpdatePostMutation,
  usePresignEditPostImagesMutation,
  useGetUserPostsFeedInfiniteQuery,
} = postsApi;
