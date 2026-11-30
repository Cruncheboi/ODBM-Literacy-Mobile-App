import { EventPost } from "@/definitions/posts";
import EditOptionButton from "../bottom_sheet/buttons/editOptionButton";
import DeleteOptionButton from "../bottom_sheet/buttons/deleteOptionButton";
import ReportOptionButton from "../bottom_sheet/buttons/reportOptionButton";
import { router } from "expo-router";
import { CreateReportSearchParams } from "@/app/postActions/createReport";
import { ContentOptionsProps } from "./testimonyOptions";
import { useDeletePostMutation } from "@/redux/query_services/injectedEndpoints.ts/posts";
import { EditPostSearchParams } from "@/app/postActions/editPost";
import BlockOptionButton from "../bottom_sheet/buttons/blockOptionButton";

interface EventOptionsProps extends ContentOptionsProps {
  content: EventPost;
}

const EventOptions = ({ content, isOwner, isAdmin }: EventOptionsProps) => {
  const [deleteEventMutation] = useDeletePostMutation();
  const { postId, authorFirebaseUid, authorName, postType } = content;
  const strPostId = String(postId);

  const onEdit = () => {
    router.navigate({
      pathname: "/postActions/editPost",
      params: { postId: strPostId, postType: "event" } as EditPostSearchParams,
    });
  };

  const onDelete = async () => {
    try {
      await deleteEventMutation({
        postId,
        postType: "event",
      }).unwrap();
      router.dismissTo("/(tabs)/posts/events");
    } catch (error) {
      console.warn(error);
    }
  };

  const onReport = async () => {
    router.navigate({
      pathname: "/postActions/createReport",
      params: { postId: strPostId } as CreateReportSearchParams,
    });
  };

  return (
    <>
      {isOwner && <EditOptionButton onEditPress={onEdit} />}
      {(isOwner || isAdmin) && <DeleteOptionButton onDelete={onDelete} />}
      {!isOwner && (
        <>
          <ReportOptionButton onReportPress={onReport} />
          <BlockOptionButton
            authorFirebaseId={authorFirebaseUid}
            contentType={postType}
            authorName={authorName}
          />
        </>
      )}
    </>
  );
};

export default EventOptions;
