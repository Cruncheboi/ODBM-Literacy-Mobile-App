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
import {
  useGetBlockedUsersFeedInfiniteQuery,
  useUnblockUserMutation,
} from "@/redux/query_services/injectedEndpoints.ts/user";
import { BlockedUserRecord } from "@/definitions/moderation";
import StyledLabel from "../styledLabel";
import StyledButton from "../styledButton";

export const BlocksList = () => {
  const { data, isFetching, isError, fetchNextPage, refetch } =
    useGetBlockedUsersFeedInfiniteQuery();

  const blockedUsers = useMemo(() => flattenFeedResponse(data?.pages), [data]);
  const hasMore = useMemo(() => extractHasMore(data?.pages), [data]);

  const [unblockUser] = useUnblockUserMutation();

  // FlashList
  const flashListRef = useRef<FlashListRef<BlockedUserRecord> | null>(null);
  const { showScrollToButton, onScrollToPressed, onScroll } =
    useListScrollController(flashListRef);
  const renderListItem = useCallback(
    ({ item }: ListRenderItemInfo<BlockedUserRecord>) => {
      return (
        <View className="px-3">
          <StyledLabel
            label={`@${item.blockedUsername}`}
            className="mb-3 text-center text-3xl text-highlight"
          />
          <StyledButton
            label={<StyledLabel label="Unblock" />}
            onPress={() =>
              unblockUser({ blockedFirebaseAuthId: item.blockedFirebaseAuthId })
            }
          />
        </View>
      );
    },
    [],
  );

  const onEndReached = async () => {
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
        data={blockedUsers}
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

export default BlocksList;
