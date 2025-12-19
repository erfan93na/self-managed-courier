import { Dimensions } from "react-native";

export const windowWidth = Math.min(Dimensions.get("window").width, 420);
export const cameraNativeHeight = (windowWidth * 4) / 3;
export const cameraViewHeight = Dimensions.get("window").height * 0.5;
export const paddingTop = cameraNativeHeight - cameraViewHeight;
export const sheetHeight = cameraViewHeight + paddingTop;
