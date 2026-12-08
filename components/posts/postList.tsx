import useListScrollController from "@/hooks/useListScrollController";
import {
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from "@shopify/flash-list";
import { View } from "react-native";
import CustomSectionSeparator from "../customSectionSeparator";
import { listEmptyComponent } from "./feed";
import { useCallback, useMemo, useRef } from "react";
import PostCard from "../postCard";
import { Post } from "@/definitions/posts";
import ScrollToButton from "../scrollToButton";
import { useGetUserPostsFeedInfiniteQuery } from "@/redux/query_services/injectedEndpoints.ts/posts";
import {
  extractHasMore,
  flattenFeedResponse,
} from "@/utility_functions/normalizeFeedData";
import { PostTypeFilterProps } from "@/definitions/api";

const PostList = ({ postTypeFilter }: PostTypeFilterProps) => {
  const { data, isFetching, isError, fetchNextPage, refetch } =
    useGetUserPostsFeedInfiniteQuery({ postTypeFilter });

  const posts = flattenFeedResponse(data?.pages);
  const hasMore = extractHasMore(data?.pages);

  // FlashList
  const flashListRef = useRef<FlashListRef<Post> | null>(null);
  const { showScrollToButton, onScrollToPressed, onScroll } =
    useListScrollController(flashListRef);
  const renderListItem = useCallback(({ item }: ListRenderItemInfo<Post>) => {
    return <PostCard post={item} />;
  }, []);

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

  const itemSeparator = useCallback(() => <CustomSectionSeparator />, []);

  const emptyComponent = useMemo(
    () => listEmptyComponent(isFetching, isError),
    [isFetching, isError],
  );

  return (
    <View className="relative flex-1 bg-primary">
      <FlashList
        contentContainerClassName="w-full flex py-3"
        className="w-full bg-primary"
        data={posts}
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

export default PostList;
