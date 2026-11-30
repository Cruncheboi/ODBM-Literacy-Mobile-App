import EditOptionButton from "../bottom_sheet/buttons/editOptionButton";
import DeleteOptionButton from "../bottom_sheet/buttons/deleteOptionButton";
import ReportOptionButton from "../bottom_sheet/buttons/reportOptionButton";
import { router } from "expo-router";
import { CreateReportSearchParams } from "@/app/postActions/createReport";
import { ContentOptionsProps } from "../posts/testimonyOptions";
import { CommentPost } from "@/definitions/comments";
import { useDeleteCommentMutation } from "@/redux/query_services/injectedEndpoints.ts/comments";
import { EditCommentSearchParams } from "@/app/postActions/editComment";
import BlockOptionButton from "../bottom_sheet/buttons/blockOptionButton";

interface CommentOptionsProps extends ContentOptionsProps {
  content: CommentPost;
}

const CommentOptions = ({ content, isOwner, isAdmin }: CommentOptionsProps) => {
  const [deleteCommentMutation] = useDeleteCommentMutation();
  const { commentId, body, postId, authorFirebaseUid, postType, authorName } =
    content;
  const strCommentId = String(commentId);

  const onEdit = () => {
    router.navigate({
      pathname: "/postActions/editComment",
      params: {
        commentId: strCommentId,
        oldBody: body,
        postId: String(postId),
      } as EditCommentSearchParams,
    });
  };

  const onDelete = async () => {
    await deleteCommentMutation({
      commentId,
      postId,
    });
  };

  const onReport = async () => {
    router.navigate({
      pathname: "/postActions/createReport",
      params: { commentId: strCommentId } as CreateReportSearchParams,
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

export default CommentOptions;
