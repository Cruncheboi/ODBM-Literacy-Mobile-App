import { View, Text, TouchableOpacity } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useColorScheme } from "nativewind";
import { router } from "expo-router";
import { ViewPostSearchParams } from "@/app/postActions/viewPost";
import { ViewReportSearchParams } from "@/app/postActions/viewReport";
import { GroupedModerationItem, ReportStatus } from "@/definitions/moderation";
import StyledLabel from "../styledLabel";

interface Props {
  reportedContent: GroupedModerationItem;
  status: ReportStatus;
}

const ReportedContentCard = ({ reportedContent, status }: Props) => {
  const {
    postId,
    commentId,
    reportCount,
    reportType,
    topReason,
    latestTimestamp,
  } = reportedContent;
  const strPostId = String(postId);
  const strCommentId = String(commentId);
  const date = new Date(latestTimestamp);

  const onPressPost = () => {
    router.push({
      pathname: "/postActions/viewReport",
      params: {
        postId: strPostId,
        commentId: strCommentId,
        contentType: reportType,
        status,
      } as ViewReportSearchParams,
    });
  };

  return (
    <View className="max-h-[340px] w-11/12 self-center rounded-xl p-3">
      <TouchableOpacity className="w-full" onPress={onPressPost}>
        <View className="flex flex-row justify-items-center">
          <StyledLabel className="font-semibold" label="Content Id: " />
          <StyledLabel
            className="text-highlight"
            label={postId ? strPostId : strCommentId}
          />
        </View>
        <View className="flex flex-row justify-items-center">
          <StyledLabel label="Most Common Flag: " className="font-semibold" />
          <StyledLabel label={topReason} className="text-highlight" />
        </View>
        <View className="flex flex-row justify-items-center">
          <StyledLabel label="Total Reports: " className="font-semibold" />
          <StyledLabel label={reportCount} className="text-highlight" />
        </View>
        <View className="flex flex-row justify-items-center">
          <StyledLabel label="Last Reported: " className="font-semibold" />
          <StyledLabel
            label={date.toLocaleDateString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
            className="text-highlight"
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};
export default ReportedContentCard;
