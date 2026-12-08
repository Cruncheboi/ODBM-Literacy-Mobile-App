import {
  useFocusEffect,
  useLocalSearchParams,
  useNavigation,
} from "expo-router";
import { View, Text, ActivityIndicator, BackHandler } from "react-native";
import CustomBackButton from "@/components/customBackButton";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from "@shopify/flash-list";
import ScrollToButton from "@/components/scrollToButton";
import useListScrollController from "@/hooks/useListScrollController";
import ReportCard from "@/components/reportCard";
import ReportedContentSection from "@/components/reportedContentSection";
import KebabIcon from "@/components/kebabIcon";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import CustomBackground from "@/components/bottom_sheet/general/customBackground";
import ContentOptionsBottomSheetView from "@/components/contentOptionsBottomSheetView";
import {
  useGetAdminSingleCommentQuery,
  useGetAdminSingleEventQuery,
  useGetAdminSingleTestimonyQuery,
  useGetReportsFromContentFeedInfiniteQuery,
} from "@/redux/query_services/injectedEndpoints.ts/moderation";
import { ReportHistoryItem } from "@/definitions/moderation";
import { ContentType } from "@/definitions/api";
import CustomBottomSheetBackdrop from "@/components/bottom_sheet/general/backdrop";
import {
  extractHasMore,
  flattenFeedResponse,
} from "@/utility_functions/normalizeFeedData";

export type ViewReportSearchParams = {
  postId: string;
  commentId: string;
  contentType: ContentType;
};

const ViewReport = () => {
  const navigation = useNavigation();
  const { postId, commentId, contentType } =
    useLocalSearchParams<ViewReportSearchParams>();

  // Reported Post data
  const numericPostId = parseInt(postId, 10);
  const numericCommentId = parseInt(commentId, 10);
  const reportedPost = useGetReportedPostData(
    contentType,
    numericPostId,
    numericCommentId,
  );

  // Report data
  const { data, isFetching, fetchNextPage, refetch } =
    useGetReportsFromContentFeedInfiniteQuery({
      commentId: numericCommentId,
      postId: numericPostId,
    });

  const reports = useMemo(
    () => flattenFeedResponse<ReportHistoryItem>(data?.pages),
    [data],
  );
  const hasMore = useMemo(() => extractHasMore(data?.pages), [data]);

  // Flashlist state
  const flashListRef = useRef<FlashListRef<ReportHistoryItem> | null>(null);
  const { onScrollToPressed, onScroll, showScrollToButton } =
    useListScrollController(flashListRef);

  // Bottom Sheet refs
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Bottom sheet callbacks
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

  const onKebabPress = useCallback(() => {
    bottomSheetRef.current?.present();
  }, []);

  // FlashList callbacks
  const onEndReached = async () => {
    console.log("last doc reached.");
    if (!hasMore || isFetching) return;
    fetchNextPage();
  };

  const onRefresh = async () => {
    reportedPost.refetch();
    refetch();
  };

  const ListEmptyComponent = useCallback(() => {
    if (isFetching) {
      return null;
    }
    return (
      <View className="w-full">
        <Text className="text-odbm-blue-500 dark:text-gray-400">
          No reports yet.
        </Text>
      </View>
    );
  }, [isFetching]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ReportHistoryItem>) => {
      return <ReportCard report={item} />;
    },
    [],
  );

  const itemSeparatorComponent = useCallback(() => {
    return <View className="p-2" />;
  }, []);

  const listHeaderComponent = useMemo(
    () => <ReportedContentSection content={reportedPost.data} />,
    [reportedPost.data],
  );

  return (
    <View className="py-safe-offset-3 flex flex-1 bg-primary px-4">
      {/* Header */}
      <View className="flex h-14 flex-row items-center justify-between">
        <CustomBackButton />
        <KebabIcon className="p-2" onPress={onKebabPress} />
      </View>
      <FlashList
        stickyHeaderHiddenOnScroll={true}
        ListHeaderComponent={listHeaderComponent}
        ItemSeparatorComponent={itemSeparatorComponent}
        ListEmptyComponent={ListEmptyComponent}
        data={reports}
        renderItem={renderItem}
        refreshing={isFetching}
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
        {reportedPost.data ? (
          <ContentOptionsBottomSheetView
            content={reportedPost.data}
            contentType={reportedPost.data.postType}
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

// Helper function to get the needed RTK Query hook
const useGetReportedPostData = (
  contentType: ContentType,
  postId: number,
  commentId: number,
) => {
  if (contentType === "testimony") {
    return useGetAdminSingleTestimonyQuery({ postId });
  } else if (contentType === "event") {
    return useGetAdminSingleEventQuery({ postId });
  } else {
    return useGetAdminSingleCommentQuery({ commentId });
  }
};

export default ViewReport;
