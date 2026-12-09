import type { AlertButton } from "react-native";
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const prompt = [title, message].filter(Boolean).join("\n");
    if (!buttons?.length) {
      window.alert(prompt);
      return;
    }
    const action = buttons.find((button) => button.style !== "cancel");
    if (window.confirm(prompt)) action?.onPress?.();
  },
};
