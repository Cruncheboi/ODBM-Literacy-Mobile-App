import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import CustomBottomSheetBackdrop from "./backdrop";
import { CustomTransparentBackground } from "./customBackground";
import StyledActivityIndicator from "@/components/general/styledActivityIndicator";
import { useEffect, useMemo, useRef } from "react";

interface LoadingIndicatorModalProps {
  isModalOpen: boolean;
}

const LoadingIndicatorModal = ({ isModalOpen }: LoadingIndicatorModalProps) => {
  const snapPoints = useMemo(() => ["100%"], []);
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (isModalOpen) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.close();
    }
  }, [isModalOpen]);

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      backdropComponent={CustomBottomSheetBackdrop}
      backgroundComponent={CustomTransparentBackground}
      handleComponent={null}
      enableOverDrag={false}
      enableDynamicSizing={false}
      enablePanDownToClose={false}
      enableContentPanningGesture={false}
      enableHandlePanningGesture={false}
    >
      <BottomSheetView className="h-full w-full items-center justify-center">
        <StyledActivityIndicator />
      </BottomSheetView>
    </BottomSheetModal>
  );
};
export default LoadingIndicatorModal;
