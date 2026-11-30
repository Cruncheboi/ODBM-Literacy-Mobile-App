import CustomOpacityButton from "@/components/customOpacityButton";
import { useColorScheme } from "nativewind";
import { View, Switch } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "@/firebaseConfig";
import { useAppDispatch } from "@/redux/hooks";
import { resetUser, updateIsSignedIn } from "@/redux/features/usersSlice";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { checkIfIsAdmin } from "@/firebase_functions/firebaseFunctions";
import StyledLabel from "@/components/styledLabel";
import {
  getSpotlightColor,
  getThemeHighlightColor,
} from "@/utility_functions/themeColor";

const Settings = () => {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const dispatch = useAppDispatch();
  const [showAdminContent, setShowAdminContent] = useState(false);

  const signOutUser = () => {
    signOut(auth)
      .then(() => {
        // Sign-out successful.
        console.log("Successfully signed out.");
        dispatch(resetUser());
        dispatch(updateIsSignedIn(false));
      })
      .catch((error) => {
        // An error happened.
        console.log(error);
      });
  };

  const checkIsAdmin = async () => {
    const isAdmin = await checkIfIsAdmin();
    setShowAdminContent(isAdmin);
  };

  useEffect(() => {
    checkIsAdmin();
  }, []);
  return (
    <View className="py-safe flex flex-1 items-center justify-start bg-primary px-6">
      <View className="flex-row gap-5">
        <StyledLabel
          className="text-lg font-semibold"
          label="Switch Default Theme"
        />
        <Switch
          value={colorScheme === "light"}
          onValueChange={toggleColorScheme}
          trackColor={{
            false: getSpotlightColor("dark"),
            true: getSpotlightColor("light"),
          }}
          thumbColor={getThemeHighlightColor(colorScheme)}
          ios_backgroundColor={getSpotlightColor("dark")}
        />
      </View>
      <CustomOpacityButton
        title="Profile"
        onPress={() => {
          router.push("/(tabs)/settings/(userInfo)/profile");
        }}
      />
      <CustomOpacityButton
        title="Your Data"
        onPress={() => {
          router.push("/(tabs)/settings/(userInfo)/userData");
        }}
      />
      {showAdminContent && (
        <CustomOpacityButton
          title="Reports"
          onPress={() => {
            router.push("/(tabs)/settings/(admin)/reports");
          }}
        />
      )}
      <CustomOpacityButton title="Sign Out" onPress={signOutUser} />
    </View>
  );
};
export default Settings;
