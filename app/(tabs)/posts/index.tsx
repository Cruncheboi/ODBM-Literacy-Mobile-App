import { PostCard } from "@/components/postCard";
import CustomSectionSeparator from "@/components/customSectionSeparator";
import { auth } from "@/firebaseConfig";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import { useColorScheme } from "nativewind";
import { useCallback, useMemo, useRef } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Octicons from "@expo/vector-icons/Octicons";
import {
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from "@shopify/flash-list";
import ScrollToButton from "@/components/scrollToButton";
import useListScrollController from "@/hooks/useListScrollController";
import { CreatePostSearchParams } from "@/app/postActions/createPost";
import { getThemeFontColor } from "@/utility_functions/themeColor";
import { useGetTestimoniesFeedInfiniteQuery } from "@/redux/query_services/injectedEndpoints.ts/testimonies";
import { TestimonyPost } from "@/definitions/posts";
import { listEmptyComponent } from "@/components/posts/feed";
import {
  extractHasMore,
  flattenFeedResponse,
} from "@/utility_functions/normalizeFeedData";

const Index = () => {
  const { colorScheme } = useColorScheme();
  const currentAuthId = auth.currentUser?.uid;

  // Post state
  const { data, isFetching, isError, fetchNextPage, refetch } =
    useGetTestimoniesFeedInfiniteQuery(
      { userAuthId: currentAuthId },
      { skip: !currentAuthId },
    );
  const testimonies = useMemo(() => flattenFeedResponse(data?.pages), [data]);
  const hasMore = useMemo(() => extractHasMore(data?.pages), [data]);

  // FlashList state
  const flashListRef = useRef<FlashListRef<TestimonyPost> | null>(null);
  const { showScrollToButton, onScrollToPressed, onScroll } =
    useListScrollController(flashListRef);

  const renderListItem = useCallback(
    ({ item }: ListRenderItemInfo<TestimonyPost>) => {
      return <PostCard post={item} />;
    },
    [],
  );

  const emptyComponent = useMemo(
    () => listEmptyComponent(isFetching, isError),
    [isFetching, isError],
  );

  const listSeparator = useCallback(() => <CustomSectionSeparator />, []);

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

  const onAddPostPressed = () => {
    router.navigate({
      pathname: "/postActions/createPost",
      params: {
        postType: "testimony",
      } as CreatePostSearchParams,
    });
  };

  const onSwitchPostPressed = () => {
    router.navigate("/(tabs)/posts/events");
  };

  return (
    <View className="pt-safe flex flex-1 bg-primary">
      <View className="border-b-2 border-textColor-body px-4 py-3">
        {/* Header */}
        <View className="flex h-12 flex-row items-center px-2">
          <View className="flex flex-1 flex-row">
            {/* Title */}
            <Text className="text-4xl font-bold tracking-wide text-textColor-primary">
              Testimony Posts
            </Text>
          </View>
          {/* Button to switch post type*/}
          <TouchableOpacity className="p-2" onPress={onSwitchPostPressed}>
            <Octicons
              name="arrow-switch"
              size={28}
              color={getThemeFontColor(colorScheme)}
            />
          </TouchableOpacity>
          {/* Button to add a post */}
          <TouchableOpacity className="p-2" onPress={onAddPostPressed}>
            <FontAwesome6
              name="plus"
              size={24}
              color={getThemeFontColor(colorScheme)}
            />
          </TouchableOpacity>
        </View>
      </View>
      <View className="relative flex-1 bg-primary">
        <FlashList
          contentContainerClassName="w-full flex py-3"
          className="w-full bg-primary"
          data={testimonies}
          renderItem={renderListItem}
          ListEmptyComponent={emptyComponent}
          ItemSeparatorComponent={listSeparator}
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
    </View>
  );
};
export default Index;
