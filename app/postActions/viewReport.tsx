import {
  router,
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
  useResolveReportMutation,
} from "@/redux/query_services/injectedEndpoints.ts/moderation";
import {
  ReportAction,
  ReportHistoryItem,
  ReportStatus,
} from "@/definitions/moderation";
import { ContentType } from "@/definitions/api";
import CustomBottomSheetBackdrop from "@/components/bottom_sheet/general/backdrop";
import {
  extractHasMore,
  flattenFeedResponse,
} from "@/utility_functions/normalizeFeedData";
import CustomSectionSeparator from "@/components/customSectionSeparator";
import StyledButton from "@/components/styledButton";
import StyledLabel from "@/components/styledLabel";
import LoadingIndicatorModal from "@/components/bottom_sheet/general/loadingIndicatorModal";
import cn from "@/utility_functions/cn";
import { useColorScheme } from "nativewind";

export type ViewReportSearchParams = {
  postId: string;
  commentId: string;
  contentType: ContentType;
  status: ReportStatus;
};

const ViewReport = () => {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();
  const { postId, commentId, contentType, status } =
    useLocalSearchParams<ViewReportSearchParams>();
  const [resolveReport] = useResolveReportMutation();
  const [resolvingReport, setResolvingReport] = useState(false);

  // Reported Post data
  const numericPostId = parseInt(postId, 10);
  const numericCommentId = parseInt(commentId, 10);
  const reportedPost = useGetReportedPostData(
    contentType,
    numericPostId,
    numericCommentId,
  );
  console.log(status);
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

  const handleReportAction = useCallback(
    async (action: ReportAction) => {
      try {
        setResolvingReport(true);
        await resolveReport({
          postId: numericPostId,
          commentId: numericCommentId,
          action,
          parentPostId: reportedPost.data?.postId ?? -1,
          contentType: contentType,
        }).unwrap();
        router.dismissTo("/(tabs)/settings/(admin)/reports");
      } finally {
        setResolvingReport(false);
      }
    },
    [numericPostId, commentId],
  );

  const isContentRemoved = useMemo(
    () => reportedPost.data?.contentStatus === "removed",
    [reportedPost],
  );

  // Display reported content with admin actions
  const listHeaderComponent = useMemo(
    () => (
      <>
        <ReportedContentSection content={reportedPost.data} />
        {status === "resolved" && (
          <StyledLabel label="Current Status: " className="mb-2 font-semibold">
            <StyledLabel
              label={
                reportedPost.data
                  ? isContentRemoved
                    ? "REMOVED"
                    : "APPROVED"
                  : "loading..."
              }
              className={cn(
                isContentRemoved ? "text-red-800" : "text-green-600",
                "underline",
              )}
            />
          </StyledLabel>
        )}
        <View className="flex flex-row">
          <StyledButton
            className="mr-2 flex-1 bg-green-600"
            label={<StyledLabel label="Approve" className="font-semibold" />}
            onPress={() => handleReportAction("approve")}
            disabled={resolvingReport}
          />
          <StyledButton
            className="flex-1 bg-red-800"
            label={
              <StyledLabel
                label="Remove"
                className={cn(
                  colorScheme === "light" && "text-white",
                  "font-semibold",
                )}
              />
            }
            onPress={() => handleReportAction("remove")}
            disabled={resolvingReport}
          />
        </View>
        <CustomSectionSeparator />
        <View className="mb-2 flex flex-row">
          <View className="flex-1">
            <Text className="text-xl font-semibold text-odbm-blue-600 dark:text-gray-200">
              Reports
            </Text>
          </View>
        </View>
      </>
    ),
    [reportedPost, resolvingReport, status],
  );

  return (
    <View className="py-safe-offset-3 flex flex-1 bg-primary">
      {/* Header */}
      <View className="mx-4 flex h-14 flex-row items-center justify-between">
        <CustomBackButton />
        <KebabIcon className="py-2" onPress={onKebabPress} />
      </View>
      <FlashList
        contentContainerClassName="px-4"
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
      <LoadingIndicatorModal isModalOpen={resolvingReport} />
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
