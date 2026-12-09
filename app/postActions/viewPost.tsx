import {
  router,
  useFocusEffect,
  useLocalSearchParams,
  useNavigation,
} from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  BackHandler,
} from "react-native";
import CustomBackButton from "@/components/customBackButton";
import CustomSectionSeparator from "@/components/customSectionSeparator";
import CommentCard from "@/components/commentCard";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from "@shopify/flash-list";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useColorScheme } from "nativewind";
import { CommentSearchParams } from "@/app/postActions/createComment";
import ScrollToButton from "@/components/scrollToButton";
import useListScrollController from "@/hooks/useListScrollController";
import KebabIcon from "@/components/kebabIcon";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import CustomBackground from "@/components/bottom_sheet/general/customBackground";
import ContentOptionsBottomSheetView from "@/components/contentOptionsBottomSheetView";
import { useGetCommentsFeedInfiniteQuery } from "@/redux/query_services/injectedEndpoints.ts/comments";
import { useGetTestimonyQuery } from "@/redux/query_services/injectedEndpoints.ts/testimonies";
import { useGetEventQuery } from "@/redux/query_services/injectedEndpoints.ts/events";
import ErrorText from "@/components/errorText";
import { PostType } from "@/definitions/posts";
import TestimonyPostDisplay from "@/components/posts/testimonyPost";
import EventPostDisplay from "@/components/posts/eventPost";
import { Content } from "@/definitions/api";
import { CommentPost } from "@/definitions/comments";
import { auth } from "@/firebaseConfig";
import CustomBottomSheetBackdrop from "@/components/bottom_sheet/general/backdrop";
import { listEmptyComponent } from "@/components/posts/feed";

export type ViewPostSearchParams = {
  postId: string;
  postType: PostType;
};

const ViewPost = () => {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();

  // POST DATA
  const { postId, postType } = useLocalSearchParams<ViewPostSearchParams>();
  const numericPostId = parseInt(postId, 10);
  const postQuery = useGetPostQuery(postType, numericPostId);
  const post = useMemo(() => postQuery.data, [postQuery]);

  // COMMENT DATA
  const commentsQuery = useGetCommentsFeedInfiniteQuery({
    postId: numericPostId,
    userAuthId: auth.currentUser?.uid,
  });
  const comments: CommentPost[] =
    commentsQuery.data?.pages.flatMap((data) => data.data) ?? [];
  const hasMore =
    commentsQuery.data?.pages[commentsQuery.data?.pages.length - 1].hasMore ??
    false;

  // FLASHLIST STATE
  const flashListRef = useRef<FlashListRef<CommentPost> | null>(null);
  const { onScrollToPressed, onScroll, showScrollToButton } =
    useListScrollController(flashListRef);

  // BOTTOM SHEET REFS
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bottomSheetContent, setBottomSheetContent] = useState<
    Content | null | undefined
  >(post);

  // BOTTOM SHEET CALLBACKS
  useFocusEffect(
    useCallback(() => {
      // Close the bottom sheet when screen loses focus
      const unsubscribe = navigation.addListener("blur", () => {
        bottomSheetRef.current?.close();
      });

      return unsubscribe;
    }, [navigation, bottomSheetRef]),
  );

  useEffect(() => {
    if (!isModalOpen) return;
    // Handle returning back to post from modal when user preforms device back navigation
    const backSubscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        bottomSheetRef.current?.dismiss();
        return true; // Prevents popping the route
      },
    );

    return () => backSubscription.remove();
  }, [isModalOpen]);

  const handleSheetChanges = useCallback((index: number) => {
    setIsModalOpen(index >= 0);
  }, []);

  const onMoreOptionsPress = (post?: Content | null) => {
    setBottomSheetContent(post);
    bottomSheetRef.current?.present();
  };

  // POST CALLBACKS
  const onEndReached = async () => {
    if (commentsQuery.isFetching || !hasMore) return;
    console.log("end reached, loading more comments.");
    commentsQuery.fetchNextPage();
  };

  const onRefresh = async () => {
    postQuery.refetch();
    commentsQuery.refetch();
  };

  const onAddCommentPressed = () => {
    router.navigate({
      pathname: "/postActions/createComment",
      params: {
        postId,
        postType,
      } as CommentSearchParams,
    });
  };

  // Header component
  const renderPostSection = useMemo(() => {
    if (!post || isNaN(numericPostId)) {
      if (!postQuery.isFetching) {
        console.log(postQuery.error, numericPostId, postType);
        return (
          <ErrorText>
            There was an error while trying to get data for this post.
          </ErrorText>
        );
      } else {
        return;
      }
    }
    const postComponent =
      post.postType === "testimony" ? (
        <TestimonyPostDisplay post={post} />
      ) : (
        <EventPostDisplay post={post} />
      );
    return (
      <>
        {postComponent}
        <CustomSectionSeparator />
        <View className="mb-3 flex flex-row items-center">
          <View className="flex-1">
            <Text className="text-xl font-semibold text-odbm-blue-600 dark:text-gray-200">
              Comments
            </Text>
          </View>
          {/* Button to add a comment */}
          <TouchableOpacity className="p-2" onPress={onAddCommentPressed}>
            <FontAwesome6
              name="plus"
              size={24}
              color={colorScheme == "light" ? "#173A64" : "white"}
            />
          </TouchableOpacity>
        </View>
      </>
    );
  }, [post, postQuery]);

  const ListEmptyComponent = useCallback(() => {
    if (commentsQuery.isFetching) {
      return null;
    }
    return (
      <View className="w-full">
        <Text className="text-odbm-blue-500 dark:text-gray-400">
          No comments yet.
        </Text>
      </View>
    );
  }, [commentsQuery.isFetching]);

  const renderComment = useCallback(
    ({ item }: ListRenderItemInfo<CommentPost>) => {
      return (
        <TouchableOpacity
          className="flex"
          onPress={() => onMoreOptionsPress(item)}
        >
          <CommentCard comment={item} />
        </TouchableOpacity>
      );
    },
    [comments],
  );

  const itemSeparatorComponent = useCallback(() => {
    return <View className="p-2" />;
  }, []);

  return (
    <View className="pt-safe-offset-3 pb-safe flex flex-1 bg-primary">
      {/* Header */}
      <View className="mx-4 flex h-14 flex-row items-center justify-between">
        <CustomBackButton />
        <KebabIcon className="py-2" onPress={() => onMoreOptionsPress(post)} />
      </View>
      <FlashList
        contentContainerClassName="px-4"
        stickyHeaderHiddenOnScroll={true}
        ListHeaderComponent={renderPostSection}
        ItemSeparatorComponent={itemSeparatorComponent}
        ListEmptyComponent={ListEmptyComponent}
        data={comments}
        renderItem={renderComment}
        refreshing={commentsQuery.isFetching}
        onRefresh={onRefresh}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        ref={flashListRef}
        onScroll={onScroll}
      />
      <View className="relative flex">
        <ScrollToButton
          onPress={onScrollToPressed}
          isHidden={!showScrollToButton}
        />
      </View>
      <BottomSheetModal
        ref={bottomSheetRef}
        onChange={handleSheetChanges}
        enablePanDownToClose
        backdropComponent={CustomBottomSheetBackdrop}
        backgroundComponent={CustomBackground}
      >
        {bottomSheetContent ? (
          <ContentOptionsBottomSheetView
            content={bottomSheetContent}
            contentType={bottomSheetContent.postType}
          />
        ) : (
          <BottomSheetView className="flex items-center justify-center">
            <ActivityIndicator />
          </BottomSheetView>
        )}
      </BottomSheetModal>
    </View>
  );
};
export default ViewPost;

export const useGetPostQuery = (postType: PostType, postId: number) => {
  if (postType === "testimony") {
    return useGetTestimonyQuery({ postId, userAuthId: auth.currentUser?.uid });
  }
  return useGetEventQuery({ postId, userAuthId: auth.currentUser?.uid });
};
