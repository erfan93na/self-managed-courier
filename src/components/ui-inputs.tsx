import { lightTheme } from "@/src/utils/theme";
import { format } from "date-fns";
import {
    DatePickerModal,
    en,
    registerTranslation,
    TimePickerModal,
} from "react-native-paper-dates";
import Animated, {
    FadeIn,
    FadeOut,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

import React, { FC, ReactNode, useCallback, useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";

interface BaseFieldProps {
    label?: string;
    containerStyle?: ViewStyle;
    labelStyle?: TextStyle;
    error?: string;
    errorStyle?: TextStyle;
}

/** ===================== TextField ===================== */
interface TextFieldProps extends BaseFieldProps, TextInputProps {}

export const TextField: FC<TextFieldProps> = ({
    label,
    containerStyle,
    labelStyle,
    style,
    error,
    errorStyle,
    ...props
}) => {
    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
            <TextInput
                style={[styles.textInput, error ? styles.inputError : null, style]}
                placeholderTextColor={lightTheme.theme.gray.light}
                {...props}
            />
            {error ? <Text style={[styles.errorText, errorStyle]}>{error}</Text> : null}
        </View>
    );
};

/** ===================== SelectField (Rewritten) ===================== */
interface SelectFieldProps extends BaseFieldProps {
    options: { label: string; value: any }[];
    selectedValue: any;
    onValueChange: (itemValue: any) => void;
    placeholder?: string;
}

export const SelectField: FC<SelectFieldProps> = ({
    label,
    containerStyle,
    labelStyle,
    options,
    selectedValue,
    onValueChange,
    error,
    errorStyle,
    placeholder = "Select an option",
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const animationProgress = useSharedValue(0);

    const toggleOpen = () => {
        const newValue = !isOpen;
        setIsOpen(newValue);
        animationProgress.value = withTiming(newValue ? 1 : 0, {
            duration: 200,
        });
    };

    const handleSelect = (value: any) => {
        onValueChange(value);
        toggleOpen();
    };

    const selectedLabel = options.find((o) => o.value === selectedValue)?.label;

    const chevronStyle = useAnimatedStyle(() => {
        return {
            transform: [{ rotate: `${animationProgress.value * 180}deg` }],
        };
    });

    return (
        <View style={[styles.container, containerStyle, { zIndex: isOpen ? 1000 : 1 }]}>
            {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}

            <Pressable
                onPress={toggleOpen}
                style={[
                    styles.selectTrigger,
                    error ? styles.inputError : null,
                    isOpen ? styles.selectTriggerActive : null,
                ]}
            >
                <Text
                    style={[
                        styles.selectText,
                        !selectedLabel && {
                            color: lightTheme.theme.gray.light,
                        },
                    ]}
                >
                    {selectedLabel || placeholder}
                </Text>

                {/* Chevron Icon (Using Unicode for 0-dependencies, swap with SVG if needed) */}
                <Animated.View style={chevronStyle}>
                    <Text style={{ color: lightTheme.theme.text, fontSize: 12 }}>▼</Text>
                </Animated.View>
            </Pressable>

            {/* Dropdown List */}
            {isOpen && (
                <Animated.View
                    entering={FadeIn.duration(200)}
                    exiting={FadeOut.duration(150)}
                    style={styles.dropdownMenu}
                >
                    <ScrollView
                        style={styles.dropdownScroll}
                        nestedScrollEnabled={true}
                        keyboardShouldPersistTaps="handled"
                    >
                        {options.map((opt, index) => {
                            const isSelected = opt.value === selectedValue;
                            return (
                                <TouchableOpacity
                                    key={`${opt.value}-${index}`}
                                    style={[
                                        styles.optionItem,
                                        isSelected && styles.optionItemSelected,
                                    ]}
                                    onPress={() => handleSelect(opt.value)}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            isSelected && styles.optionTextSelected,
                                        ]}
                                    >
                                        {opt.label}
                                    </Text>
                                    {isSelected && <Text style={styles.checkIcon}>✓</Text>}
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </Animated.View>
            )}

            {error ? <Text style={[styles.errorText, errorStyle]}>{error}</Text> : null}
        </View>
    );
};

registerTranslation("en", en);

/** ===================== DatePickerField ===================== */
interface DatePickerFieldProps extends BaseFieldProps {
    value: Date;
    mode?: "date" | "time" | "datetime";
    onChange: (date?: Date) => void;
}

export const DatePickerField: FC<DatePickerFieldProps> = ({
    label,
    containerStyle,
    labelStyle,
    error,
    errorStyle,
    value,
    mode = "date",
    onChange,
}) => {
    const [visible, setVisible] = useState(false);

    const handleOpen = () => setVisible(true);
    const handleDismiss = useCallback(() => setVisible(false), []);

    const handleDateConfirm = useCallback(
        (params: any) => {
            setVisible(false);
            onChange(params.date);
        },
        [onChange],
    );

    const handleTimeConfirm = useCallback(
        ({ hours, minutes }: { hours: number; minutes: number }) => {
            setVisible(false);
            if (!value) {
                const now = new Date();
                now.setHours(hours);
                now.setMinutes(minutes);
                return onChange(now);
            }
            const updated = new Date(value);
            updated.setHours(hours);
            updated.setMinutes(minutes);
            onChange(updated);
        },
        [value, onChange],
    );

    const getDisplayValue = () => {
        if (!value) return "Select";
        try {
            return mode === "time" ? format(value, "HH:mm") : format(value, "yyyy-MM-dd");
        } catch {
            return value?.toString?.() || "";
        }
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}

            <TouchableOpacity
                onPress={handleOpen}
                style={{
                    borderWidth: 1,
                    borderColor: error ? lightTheme.theme.error : lightTheme.theme.border,
                    borderRadius: 8,
                    padding: 12,
                    backgroundColor: lightTheme.theme.box,
                }}
            >
                <Text style={{ color: lightTheme.theme.text }}>{getDisplayValue()}</Text>
            </TouchableOpacity>

            {mode === "date" && (
                <DatePickerModal
                    locale="en"
                    mode="single"
                    visible={visible}
                    onDismiss={handleDismiss}
                    date={value}
                    onConfirm={handleDateConfirm}
                />
            )}

            {mode === "time" && (
                <TimePickerModal
                    visible={visible}
                    onDismiss={handleDismiss}
                    onConfirm={handleTimeConfirm}
                    locale="en"
                    hours={value ? value.getHours() : undefined}
                    minutes={value ? value.getMinutes() : undefined}
                />
            )}

            {error ? <Text style={[styles.errorText, errorStyle]}>{error}</Text> : null}
        </View>
    );
};

/** ===================== Button ===================== */
interface ButtonProps extends BaseFieldProps {
    title: ReactNode;
    onPress: () => void;
    buttonStyle?: ViewStyle;
    titleStyle?: TextStyle;
}

export const Button: FC<ButtonProps> = ({
    title,
    onPress,
    containerStyle,
    buttonStyle,
    titleStyle,
}) => {
    return (
        <View style={[styles.container, containerStyle]}>
            <TouchableOpacity style={[styles.button, buttonStyle]} onPress={onPress}>
                {typeof title === "string" ? (
                    <Text style={[styles.buttonText, titleStyle]}>{title}</Text>
                ) : (
                    title
                )}
            </TouchableOpacity>
        </View>
    );
};

/** ===================== Styles ===================== */
const styles = StyleSheet.create({
    container: {
        marginVertical: 8,
        position: "relative",
    },
    label: {
        fontSize: 14,
        marginBottom: 4,
        color: lightTheme.theme.text,
        fontWeight: "500",
    },
    textInput: {
        borderWidth: 1,
        borderColor: lightTheme.theme.border,
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: lightTheme.theme.box,
        color: lightTheme.theme.text,
    },
    errorText: {
        color: lightTheme.theme.error,
        fontSize: 12,
        marginTop: 4,
    },
    inputError: {
        borderColor: lightTheme.theme.error,
    },
    button: {
        backgroundColor: lightTheme.theme.primary,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: {
        color: lightTheme.theme.white,
        fontSize: 16,
        fontWeight: "600",
    },

    /** ------------ SelectField Specific Styles ------------ */
    selectTrigger: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: lightTheme.theme.border,
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 12,
        backgroundColor: lightTheme.theme.box,
    },
    selectTriggerActive: {
        borderColor: lightTheme.theme.primary,
    },
    selectText: {
        color: lightTheme.theme.text,
        fontSize: 16,
    },
    dropdownMenu: {
        position: "absolute",
        top: "105%",
        left: 0,
        right: 0,
        backgroundColor: lightTheme.theme.box,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: lightTheme.theme.border,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3.84,
        elevation: 5,
        maxHeight: 200,
        zIndex: 9999,
    },
    dropdownScroll: {
        paddingVertical: 4,
    },
    optionItem: {
        paddingVertical: 12,
        paddingHorizontal: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    optionItemSelected: {
        backgroundColor: lightTheme.theme.gray.light + "20",
    },
    optionText: {
        color: lightTheme.theme.text,
        fontSize: 16,
    },
    optionTextSelected: {
        color: lightTheme.theme.primary,
        fontWeight: "600",
    },
    checkIcon: {
        color: lightTheme.theme.primary,
        fontSize: 16,
    },
});
