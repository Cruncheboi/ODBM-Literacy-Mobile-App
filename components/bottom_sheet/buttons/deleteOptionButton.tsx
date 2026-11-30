import { BackHandler, View } from "react-native";
import StyledButton from "../../styledButton";
import StyledLabel from "../../styledLabel";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { getThemeFontColor } from "@/utility_functions/themeColor";
import { useColorScheme } from "nativewind";
import { BottomSheetModal, useBottomSheetModal } from "@gorhom/bottom-sheet";
import { useEffect, useRef, useState } from "react";
import StyledBottomSheetView from "../general/styledBottomSheetView";
import CustomBottomSheetBackdrop from "../general/backdrop";
import CustomBackground from "../general/customBackground";
import StyledActivityIndicator from "@/components/general/styledActivityIndicator";

export interface DeleteOptionsProps {
  onDelete: () => Promise<void>;
}

const DeleteOptionButton = ({ onDelete }: DeleteOptionsProps) => {
  const { colorScheme } = useColorScheme();
  const { dismiss, dismissAll } = useBottomSheetModal();
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isConfirmModalOpen) return;
    // Handle returning back to post from modal when user preforms device back navigation
    const backSubscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        bottomSheetRef.current?.dismiss();
        return true; // Prevents popping the route
      },
    );

    return () => backSubscription.remove();
  }, [isConfirmModalOpen]);

  const handleDeletePress = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await onDelete();
      dismissAll();
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <StyledButton
        icon={
          <View className="pr-4">
            <MaterialIcons
              name="delete"
              size={24}
              color={getThemeFontColor(colorScheme)}
            />
          </View>
        }
        label={<StyledLabel label="Delete" />}
        onPress={() => bottomSheetRef.current?.present()}
      />
      <BottomSheetModal
        ref={bottomSheetRef}
        backdropComponent={CustomBottomSheetBackdrop}
        backgroundComponent={CustomBackground}
        stackBehavior="push"
        onChange={(index) => setIsConfirmModalOpen(index >= 0)}
      >
        <StyledBottomSheetView>
          {isLoading && <StyledActivityIndicator />}
          {!isLoading && (
            <>
              <StyledButton
                className="bg-red-700"
                label={
                  <StyledLabel
                    label="Confirm Deletion"
                    className="text-white"
                  />
                }
                onPress={handleDeletePress}
              />
              <StyledButton
                label={<StyledLabel label="Go Back" />}
                onPress={() => bottomSheetRef.current?.close()}
              />
            </>
          )}
        </StyledBottomSheetView>
      </BottomSheetModal>
    </>
  );
};
export default DeleteOptionButton;
