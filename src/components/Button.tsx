import { lightTheme } from "@/src/utils/theme";
import React from "react";
import {
    DimensionValue,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    TouchableOpacityProps,
    ViewStyle,
} from "react-native";

interface ButtonProps extends TouchableOpacityProps {
    text: string;
    width?: DimensionValue | number;
    style?: ViewStyle | ViewStyle[];
    textStyle?: TextStyle | TextStyle[];
}

const Button: React.FC<ButtonProps> = ({
    text,
    width = "100%",
    style,
    textStyle,
    disabled,
    ...touchableProps
}) => {
    const wrapperStyles = [
        styles.buttonWrapper,
        { width },
        disabled && styles.buttonWrapperDisabled,
        style,
    ];

    const textStyles = [styles.buttonText, textStyle];

    return (
        <TouchableOpacity
            style={wrapperStyles}
            activeOpacity={0.7}
            disabled={disabled}
            {...touchableProps}
        >
            <Text style={textStyles}>{text}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    buttonWrapper: {
        backgroundColor: lightTheme.theme.primary,
        height: 50,
        borderRadius: 27,
        justifyContent: "center",
        alignItems: "center",
        alignSelf: "center",
    },
    buttonWrapperDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center",
    },
});

export default Button;
