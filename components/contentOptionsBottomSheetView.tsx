import { BottomSheetView } from "@gorhom/bottom-sheet";
import { auth } from "@/firebaseConfig";
import { useEffect, useState } from "react";
import { checkIfIsAdmin } from "@/firebase_functions/firebaseFunctions";
import { EventPost, TestimonyPost } from "@/definitions/posts";
import { CommentPost } from "@/definitions/comments";
import { Content, ContentType } from "@/definitions/api";
import TestimonyOptions from "./posts/testimonyOptions";
import EventOptions from "./posts/eventOptions";
import CommentOptions from "./comments/commentOptions";

interface ContentOptionsProps {
  content: Content;
  contentType: ContentType;
}

const ContentOptionsBottomSheetView = ({
  content,
  contentType,
}: ContentOptionsProps) => {
  const { authorFirebaseUid } = content;
  const [isAdmin, setIsAdmin] = useState(false);
  const isOwner = authorFirebaseUid === auth.currentUser?.uid;

  const getIsAdmin = async () => {
    const isAdmin = await checkIfIsAdmin();
    setIsAdmin(isAdmin);
  };

  useEffect(() => {
    getIsAdmin();
  }, []);

  return (
    <BottomSheetView className="mb-safe items-center justify-center gap-4 px-4 py-8">
      {/** Testimony Options */}
      {contentType === "testimony" && (
        <TestimonyOptions
          content={content as TestimonyPost}
          isAdmin={isAdmin}
          isOwner={isOwner}
        />
      )}
      {/** Event Options */}
      {contentType === "event" && (
        <EventOptions
          content={content as EventPost}
          isAdmin={isAdmin}
          isOwner={isOwner}
        />
      )}
      {/** Comment Options */}
      {contentType === "comment" && (
        <CommentOptions
          content={content as CommentPost}
          isAdmin={isAdmin}
          isOwner={isOwner}
        />
      )}
    </BottomSheetView>
  );
};
export default ContentOptionsBottomSheetView;
