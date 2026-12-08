import {
  getThemeFontColor,
  getThemeHighlightColor,
} from "@/utility_functions/themeColor";
import cn from "@/utility_functions/cn";
import { useColorScheme } from "nativewind";
import { TextInput, KeyboardAvoidingView, Platform } from "react-native";
import type { TextInputProps } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";

interface Props extends TextInputProps {
  children?: React.ReactNode;
  inputClassName?: string;
  containerClassName?: string;
  maxLen?: number;
}

const StyledTextInput = ({
  children,
  containerClassName,
  inputClassName,
  multiline = false,
  maxLen = 256,
  editable = true,
  showSoftInputOnFocus = true,
  ...textInputProps
}: Props) => {
  const { colorScheme } = useColorScheme();
  const headerHeight = useHeaderHeight();

  return (
    <KeyboardAvoidingView
      className={cn(
        "min-h-16 flex-1 flex-row rounded-md bg-secondary p-2",
        containerClassName,
      )}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={headerHeight}
    >
      <TextInput
        numberOfLines={13}
        textAlignVertical={multiline ? "top" : "center"}
        cursorColor={getThemeFontColor(colorScheme)}
        selectionColor={getThemeHighlightColor(colorScheme)}
        selectTextOnFocus={false}
        className={cn("flex-1 text-textColor-body", inputClassName)}
        placeholderClassName="opacity-70"
        placeholderTextColor={getThemeFontColor(colorScheme)}
        maxLength={maxLen}
        showSoftInputOnFocus={showSoftInputOnFocus}
        editable={editable}
        multiline={multiline}
        {...textInputProps}
      />
      {children}
    </KeyboardAvoidingView>
  );
};
export default StyledTextInput;
