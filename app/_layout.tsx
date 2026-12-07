import "@/global.css";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider } from "react-redux";
import store from "../redux/store";
import { PersistGate } from "redux-persist/integration/react";
import { persistStore } from "redux-persist";
import { auth } from "@/firebaseConfig";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { ToastContainer } from "@ncrft/native-toast";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { cssInterop } from "nativewind";
import { Image } from "expo-image";
import { User } from "firebase/auth";

cssInterop(Image, {
  className: "style",
});
SplashScreen.setOptions({
  duration: 1000,
  fade: true,
});
SplashScreen.preventAutoHideAsync();

const persistor = persistStore(store);

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  // router
  const router = useRouter();
  const segments = useSegments();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });

    return () => unsubscribe();
  }, []);

  // Handle redirects safely based on current route segments
  useEffect(() => {
    // Wait until auth finishes checking and router is mounted
    if (initializing || !navigationState?.key) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (user && inAuthGroup) {
      // Logged in, but still on a sign-in/sign-up screen -> go home
      router.replace("/(tabs)/home");
      SplashScreen.hide();
    } else if (!user && !inAuthGroup) {
      // Logged out, and trying to view a protected screen -> go to sign in
      router.replace("/(auth)/signIn");
      SplashScreen.hide();
    }
  }, [user, initializing, segments, navigationState?.key]);

  const [loaded, error] = useFonts({
    "Bounded Black": require("@/assets/fonts/Bounded Black.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  // THEMES
  const darkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: "#222222",
      card: "#0f0f0f",
    },
  };
  const lightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#f5f5f5",
      card: "#f5f5f5",
    },
  };
  const currentTheme = colorScheme === "dark" ? darkTheme : lightTheme;

  if (!loaded && !error) {
    return null;
  }

  return (
    <>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <SafeAreaProvider>
            <GestureHandlerRootView>
              <BottomSheetModalProvider>
                <StatusBar style="auto" />
                <ThemeProvider value={currentTheme}>
                  <Stack
                    screenOptions={{
                      animation: "fade",
                      headerShown: false,
                    }}
                    initialRouteName="index"
                  >
                    <Stack.Screen name="index" />
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="(pdfs)" />
                    <Stack.Screen name="(auth)" />
                    <Stack.Screen name="postActions" />
                  </Stack>
                </ThemeProvider>
              </BottomSheetModalProvider>
            </GestureHandlerRootView>
            <ToastContainer theme={colorScheme ?? "dark"} />
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </>
  );
}
