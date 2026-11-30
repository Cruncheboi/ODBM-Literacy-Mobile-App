import { View, TouchableOpacity, TextInputProps } from "react-native";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useState } from "react";
import StyledTextInput from "./styledTextInput";
import { getThemeHighlightColor } from "@/utility_functions/themeColor";
import { useColorScheme } from "nativewind";

const SecureTextInput = ({
  editable = true,
  showSoftInputOnFocus = true,
  ...props
}: TextInputProps) => {
  const [hideText, setHideText] = useState(true);
  const { colorScheme } = useColorScheme();

  return (
    <View className="flex flex-row items-center rounded-md bg-secondary">
      <StyledTextInput
        secureTextEntry={hideText}
        autoComplete="password"
        autoCapitalize="none"
        {...props}
      />
      <TouchableOpacity
        onPress={() => setHideText((state) => !state)}
        className="ml-2 pr-2"
      >
        {hideText ? (
          <FontAwesome5
            name="eye"
            size={28}
            color={getThemeHighlightColor(colorScheme)}
          />
        ) : (
          <FontAwesome5
            name="eye-slash"
            size={28}
            color={getThemeHighlightColor(colorScheme)}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};
export default SecureTextInput;
