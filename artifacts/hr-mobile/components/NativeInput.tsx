import React from "react";
import { Platform, TextInput, TextInputProps } from "react-native";

/**
 * Cross-platform TextInput wrapper that fixes Android-specific issues:
 * - Removes the default Android underline (underlineColorAndroid)
 * - Removes extra font padding on Android (includeFontPadding: false)
 * - Applies textAlignVertical: "center" for single-line, "top" for multiline
 */
const NativeInput = React.forwardRef<TextInput, TextInputProps>(
  ({ style, multiline, ...props }, ref) => {
    return (
      <TextInput
        ref={ref}
        multiline={multiline}
        underlineColorAndroid="transparent"
        selectionColor="#5334FE"
        style={[
          Platform.OS === "android" && ({
            includeFontPadding: false,
            textAlignVertical: multiline ? "top" : "center",
          } as any),
          style,
        ]}
        {...props}
      />
    );
  }
);

NativeInput.displayName = "NativeInput";
export default NativeInput;
