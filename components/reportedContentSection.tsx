import { ActivityIndicator, Text, View } from "react-native";
import CustomSectionSeparator from "./customSectionSeparator";
import StyledButton from "./styledButton";
import StyledLabel from "./styledLabel";
import { useCallback } from "react";
import { router } from "expo-router";
import { ViewPostSearchParams } from "@/app/postActions/viewPost";
import TestimonyPostDisplay from "./posts/testimonyPost";
import EventPostDisplay from "./posts/eventPost";
import {
  CommentPostDisplay,
  LinkToParentPostButton,
} from "./comments/commentPost";
import { Post } from "@/definitions/posts";
import { AdminCommentPost } from "@/definitions/moderation";

interface Props {
  content?: Post | AdminCommentPost | null;
}

const ReportedContentSection = ({ content }: Props) => {
  if (!content) {
    return <ActivityIndicator />;
  }

  const { postType } = content;

  return (
    <>
      {postType === "testimony" && <TestimonyPostDisplay post={content} />}
      {postType === "event" && <EventPostDisplay post={content} />}
      {postType === "comment" && (
        <View className="mb-3">
          <CommentPostDisplay post={content} />
          <LinkToParentPostButton
            postId={String(content.postId)}
            parentPostType={content.parentPostType}
          />
        </View>
      )}
    </>
  );
};

export default ReportedContentSection;
