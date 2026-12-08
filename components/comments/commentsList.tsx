import useListScrollController from "@/hooks/useListScrollController";
import {
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from "@shopify/flash-list";
import { View } from "react-native";
import CustomSectionSeparator from "../customSectionSeparator";
import { useCallback, useMemo, useRef } from "react";
import ScrollToButton from "../scrollToButton";
import {
  extractHasMore,
  flattenFeedResponse,
} from "@/utility_functions/normalizeFeedData";
import { listEmptyComponent } from "../posts/feed";
import { useGetUserCommentsFeedInfiniteQuery } from "@/redux/query_services/injectedEndpoints.ts/comments";
import { CommentPost } from "@/definitions/comments";
import { CommentPostDisplay, LinkToParentPostButton } from "./commentPost";

export const CommentsList = () => {
  const { data, isFetching, isError, fetchNextPage, refetch } =
    useGetUserCommentsFeedInfiniteQuery();

  const comments = useMemo(() => flattenFeedResponse(data?.pages), [data]);
  const hasMore = useMemo(() => extractHasMore(data?.pages), [data]);

  // FlashList
  const flashListRef = useRef<FlashListRef<CommentPost> | null>(null);
  const { showScrollToButton, onScrollToPressed, onScroll } =
    useListScrollController(flashListRef);
  const renderListItem = useCallback(
    ({ item }: ListRenderItemInfo<CommentPost>) => {
      return (
        <View className="px-3">
          <CommentPostDisplay post={item} />
          <LinkToParentPostButton
            postId={String(item.postId)}
            parentPostType={item.parentPostType}
          />
        </View>
      );
    },
    [],
  );

  const onEndReached = async () => {
    console.log("last doc reached.");
    if (!hasMore || isFetching) return;
    fetchNextPage();
  };

  const onRefresh = async () => {
    if (!isFetching) {
      refetch();
    }
  };

  const itemSeparator = useCallback(
    () => <CustomSectionSeparator className="my-6" />,
    [],
  );

  const emptyComponent = useMemo(
    () => listEmptyComponent(isFetching, isError),
    [isFetching, isError],
  );

  return (
    <View className="relative flex-1 bg-primary">
      <FlashList
        contentContainerClassName="w-full flex py-3"
        className="w-full bg-primary"
        data={comments}
        renderItem={renderListItem}
        ListEmptyComponent={emptyComponent}
        ItemSeparatorComponent={itemSeparator}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        refreshing={isFetching}
        onRefresh={onRefresh}
        ref={flashListRef}
        onScroll={onScroll}
      />
      <ScrollToButton
        onPress={onScrollToPressed}
        isHidden={!showScrollToButton}
      />
    </View>
  );
};

export default CommentsList;
