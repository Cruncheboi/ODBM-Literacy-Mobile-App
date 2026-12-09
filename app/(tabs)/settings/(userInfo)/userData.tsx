import CustomBottomSheetBackdrop from "@/components/bottom_sheet/general/backdrop";
import CustomBackground from "@/components/bottom_sheet/general/customBackground";
import CommentsList from "@/components/comments/commentsList";
import CustomBackButton from "@/components/customBackButton";
import PostList from "@/components/posts/postList";
import SelectableButton from "@/components/selectableButton";
import StyledLabel from "@/components/styledLabel";
import BlocksList from "@/components/user/blocksList";
import { PostTypeFilter } from "@/definitions/api";
import { getThemeFontColor } from "@/utility_functions/themeColor";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useColorScheme } from "nativewind";
import { useCallback, useMemo, useRef, useState } from "react";
import { View } from "react-native";

type ContentViewOption = "blocks" | "posts" | "comments";

const UserData = () => {
  const { colorScheme } = useColorScheme();
  const [contentView, setContentView] = useState<ContentViewOption>("posts");
  const [postTypeFilter, setPostTypeFilter] = useState<PostTypeFilter>("all");
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const isPostsSelected = useMemo(() => contentView === "posts", [contentView]);
  const isBlocksSelected = useMemo(
    () => contentView === "blocks",
    [contentView],
  );
  const isCommentsSelected = useMemo(
    () => contentView === "comments",
    [contentView],
  );
  const contentLabel = useMemo(() => {
    if (contentView === "blocks") {
      return "Blocked Users";
    } else if (contentView === "posts") {
      return "Posts Made by You";
    } else {
      return "Comments Made by You";
    }
  }, [isPostsSelected, isBlocksSelected, isCommentsSelected]);

  const handlePostSelect = useCallback((type: PostTypeFilter) => {
    setContentView("posts");
    setPostTypeFilter(type);
  }, []);

  return (
    <View className="pt-safe flex flex-1 bg-primary">
      <View className="border-b-2 border-borderColor-primary px-2 py-3">
        {/* Header */}
        <View className="flex flex-row items-center px-4">
          <CustomBackButton />
          <View className="flex flex-1 flex-row items-center pl-2">
            {/* Title */}
            <StyledLabel
              label={contentLabel}
              className="font-semibold tracking-wide"
            />
            <View className="flex-1 items-end p-2">
              <View className="items-center">
                <Ionicons
                  name="filter"
                  size={26}
                  color={getThemeFontColor(colorScheme)}
                  onPress={() => bottomSheetModalRef.current?.present()}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
      {isPostsSelected && <PostList postTypeFilter={postTypeFilter} />}
      {isCommentsSelected && <CommentsList />}
      {isBlocksSelected && <BlocksList />}
      <BottomSheetModal
        ref={bottomSheetModalRef}
        enablePanDownToClose
        backdropComponent={CustomBottomSheetBackdrop}
        backgroundComponent={CustomBackground}
      >
        <BottomSheetView className="pb-safe-offset-4 px-4">
          <View className="flex items-center justify-center pb-4">
            <StyledLabel
              label="Choose Content to View"
              className="text-2xl font-semibold tracking-wide"
            />
          </View>
          <StyledLabel
            label="Your Posts"
            className="font-semibold tracking-wide"
          />
          <View className="rounded-lg bg-bgColor-spotlight px-4">
            <SelectableButton
              isSelected={postTypeFilter === "all" && isPostsSelected}
              handleSelectAction={() => handlePostSelect("all")}
            >
              <StyledLabel label="All" />
            </SelectableButton>
            <SelectableButton
              isSelected={postTypeFilter === "testimony" && isPostsSelected}
              handleSelectAction={() => handlePostSelect("testimony")}
            >
              <StyledLabel label="Testimonies" />
            </SelectableButton>
            <SelectableButton
              isSelected={postTypeFilter === "event" && isPostsSelected}
              handleSelectAction={() => handlePostSelect("event")}
            >
              <StyledLabel label="Events" />
            </SelectableButton>
          </View>
          <SelectableButton
            isSelected={isBlocksSelected}
            handleSelectAction={() => setContentView("blocks")}
          >
            <StyledLabel label="Your Blocks" className="font-semibold" />
          </SelectableButton>
          <SelectableButton
            isSelected={isCommentsSelected}
            handleSelectAction={() => setContentView("comments")}
          >
            <StyledLabel label="Your Comments" className="font-semibold" />
          </SelectableButton>
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
};
export default UserData;
