import { BackHandler, View } from "react-native";
import StyledButton from "../../styledButton";
import { getThemeFontColor } from "@/utility_functions/themeColor";
import StyledLabel from "../../styledLabel";
import { useColorScheme } from "nativewind";
import { useBlockUserMutation } from "@/redux/query_services/injectedEndpoints.ts/user";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { ContentType } from "@/definitions/api";
import { BottomSheetModal, useBottomSheetModal } from "@gorhom/bottom-sheet";
import { useEffect, useRef, useState } from "react";
import CustomBackground from "../general/customBackground";
import CustomBottomSheetBackdrop from "../general/backdrop";
import StyledBottomSheetView from "../general/styledBottomSheetView";
import StyledActivityIndicator from "@/components/general/styledActivityIndicator";
import { router } from "expo-router";

export interface BlockOptionProps {
  authorName: string;
  authorFirebaseId: string;
  contentType: ContentType;
}

const BlockOptionButton = ({
  authorName,
  authorFirebaseId,
  contentType,
}: BlockOptionProps) => {
  const { colorScheme } = useColorScheme();
  const [blockUser] = useBlockUserMutation();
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

  const handleBlockPress = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      // await blockUser({ blockedFirebaseAuthId: authorFirebaseId }).unwrap();
      if (contentType === "comment") {
        bottomSheetRef.current?.dismiss();
      } else {
        dismissAll();
        router.back();
      }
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
            <FontAwesome6
              name="user-slash"
              size={28}
              color={getThemeFontColor(colorScheme)}
            />
          </View>
        }
        label={<StyledLabel label="Block User" />}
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
              <StyledLabel label="Blocking this user will hide all content made by them." />
              <StyledButton
                className="bg-red-700"
                icon={
                  <View className="pr-4">
                    <FontAwesome6
                      name="user-slash"
                      size={28}
                      color={getThemeFontColor(colorScheme)}
                    />
                  </View>
                }
                label={
                  <StyledLabel
                    label={`Block ${authorName}`}
                    className="text-white"
                  />
                }
                onPress={handleBlockPress}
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

export default BlockOptionButton;
