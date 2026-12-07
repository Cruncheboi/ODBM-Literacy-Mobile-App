import { useAppSelector } from "@/redux/hooks";
import { Redirect, router, useRootNavigationState } from "expo-router";
import { useEffect } from "react";
import { Text, View, Image, TouchableHighlight } from "react-native";

export default function Index() {
  const isSignedIn = useAppSelector((state) => state.users.isSignedIn);
  const rootNavigationState = useRootNavigationState();
  const navigatorReady = rootNavigationState?.key;

  // useEffect(() => {
  //   router.replace("/(tabs)/home");
  // }, []);

  // Manage user route based on authentication status
  // useEffect(() => {
  //   if (!navigatorReady) return;
  //   if (isSignedIn) {
  //     router.replace("/(tabs)/home");
  //   } else {
  //     router.replace("/signIn");
  //   }
  // }, [navigatorReady]);

  return (
    // <View className="flex-1 items-center justify-around bg-primary">
    //   <Image
    //     source={require("@/assets/images/our-daily-bread-logo.png")}
    //     className="size-48"
    //     resizeMode="contain"
    //   />
    // </View>
    <Redirect href="/(auth)/signIn" />
  );
}
