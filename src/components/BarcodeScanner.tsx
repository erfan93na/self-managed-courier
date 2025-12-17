import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import {
    Dimensions,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { lightTheme } from "@/src/utils/theme";
import BarcodeScanning from "@react-native-ml-kit/barcode-scanning";
import Button from "./Button";
import CustomBottomSheet, { BottomSheetRef } from "./CustomBottomSheet";

export interface BarcodeScannerRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface BarcodeScannerProps {
    onBarcodeScanned: (barcode: string) => Promise<void>;
    onSuccess?: (result: string) => void;
    statusText?: string;
    scanButtonText?: string;
    manualTitle?: string;
    submitButtonText?: string;
}

const BarcodeScanner = forwardRef<BarcodeScannerRef, BarcodeScannerProps>(function BarcodeScanner(
    {
        onBarcodeScanned,
        onSuccess,
        statusText,
        scanButtonText = "Scan Parcel",
        manualTitle = "Enter Barcode Manually",
        submitButtonText = "Submit Barcode",
    },
    ref,
) {
    const [permission, requestPermission] = useCameraPermissions();
    const [manualBarcode, setManualBarcode] = useState("");
    const [facing] = useState<CameraType>("back");
    const [showManualModal, setShowManualModal] = useState(false);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const bottomSheetRef = useRef<BottomSheetRef>(null);

    // public API
    useImperativeHandle(ref, () => ({
        open: () => bottomSheetRef.current?.open(),
        close: () => bottomSheetRef.current?.close(),
        toggle: () => bottomSheetRef.current?.toggle(),
    }));

    const cameraRef = useRef<CameraView>(null);

    const captureAndScan = async () => {
        if (!cameraRef.current) return;

        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.5,
                base64: false,
                skipProcessing: true,
                shutterSound: false,
            });

            const barcodes = await BarcodeScanning.scan(photo.uri);
            if (barcodes.length > 0) {
                const code = barcodes[0].value;
                await onBarcodeScanned(code);
                onSuccess?.(code);
            }
        } catch (err) {
            console.warn("ML Kit scanning failed", err);
        }
    };

    const handleManualSubmit = async () => {
        const code = manualBarcode.trim();
        if (!code) return;

        try {
            await onBarcodeScanned(code);
            onSuccess?.(code);
            setManualBarcode("");
            setShowManualModal(false);
        } catch (err) {
            console.error(err);
        }
    };

    if (!permission) {
        return null;
    }

    // PERMISSION NOT GRANTED → must appear INSIDE the bottom sheet
    if (!permission.granted) {
        return (
            <CustomBottomSheet
                ref={bottomSheetRef}
                onOpen={() => setIsSheetOpen(true)}
                onClose={() => setIsSheetOpen(false)}
                containerStyle={styles.sheetContainer}
            >
                <View style={styles.permissionContainer}>
                    <Text style={styles.message}>We need your camera permission</Text>
                    <Button text="Grant Permission" onPress={requestPermission} />
                </View>
            </CustomBottomSheet>
        );
    }
    return (
        <>
            <CustomBottomSheet
                ref={bottomSheetRef}
                onOpen={() => setIsSheetOpen(true)}
                onClose={() => setIsSheetOpen(false)}
                containerStyle={[styles.sheetContainer, styles.sheetContainerGranted]}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={[styles.sheetContent]}
                >
                    <View style={styles.sheetContentHeader}>
                        {/* Status */}
                        {statusText && (
                            <View style={styles.statusWrapper}>
                                <Text style={styles.statusText}>{statusText}</Text>
                            </View>
                        )}
                        <View style={styles.sheetContentHeaderRow}>
                            <View style={styles.scanButtonWrapper}>
                                <Button
                                    text={scanButtonText}
                                    onPress={captureAndScan}
                                    width="100%"
                                />
                            </View>
                            <TouchableOpacity
                                style={styles.manualButton}
                                onPress={() => setShowManualModal(true)}
                            >
                                <Icon name="keyboard" size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* CAMERA */}
                    <View style={styles.cameraContainer}>
                        {isSheetOpen && (
                            <>
                                <CameraView
                                    ref={cameraRef}
                                    style={StyleSheet.absoluteFill}
                                    facing={facing}
                                    autofocus="on"
                                />

                                {/* Overlay guide box */}
                                <View pointerEvents="none" style={styles.guideBox} />
                            </>
                        )}
                    </View>
                </KeyboardAvoidingView>
            </CustomBottomSheet>

            {/* MANUAL ENTRY MODAL */}
            <Modal
                visible={showManualModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowManualModal(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.manualModalOuter}
                >
                    <View style={styles.manualModalInner}>
                        <Pressable
                            onPress={() => setShowManualModal(false)}
                            style={styles.modalCloseButton}
                        >
                            <Icon name="close" size={20} />
                        </Pressable>

                        <ScrollView keyboardShouldPersistTaps="handled">
                            <Text style={styles.manualTitle}>{manualTitle}</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Enter barcode"
                                value={manualBarcode}
                                onChangeText={setManualBarcode}
                                autoFocus
                                onSubmitEditing={handleManualSubmit}
                            />

                            <Button
                                text={submitButtonText}
                                onPress={handleManualSubmit}
                                width="100%"
                            />
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </>
    );
});

export default BarcodeScanner;
const windowWidth = Dimensions.get("window").width;
const cameraNativeHeight = (windowWidth * 4) / 3;
const cameraViewHeight = Dimensions.get("window").height * 0.5;
const paddingTop = cameraNativeHeight - cameraViewHeight;
const sheetHeight = cameraViewHeight + paddingTop;
const styles = StyleSheet.create({
    sheetContainer: {
        backgroundColor: "white",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        overflow: "hidden",
    },
    sheetContainerGranted: {
        height: sheetHeight,
    },
    sheetContent: {
        overflow: "hidden",
        flex: 1,
    },
    sheetContentHeader: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        height: paddingTop,
        position: "absolute",
        width: "100%",
        top: 0,
        justifyContent: "center",
    },
    /* PERMISSION VIEW */
    sheetContentHeaderRow: {
        flexDirection: "row",
        gap: 15,
        alignItems: "center",
    },
    permissionContainer: {
        alignItems: "center",
        padding: 20,
    },
    message: { textAlign: "center", marginBottom: 10 },

    /* Camera */
    cameraContainer: {
        overflow: "hidden",
        height: cameraViewHeight,
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        top: paddingTop,
    },
    camera: {
        flex: 1,
    },

    scanButtonWrapper: {
        alignItems: "center",
        flex: 1,
    },
    scanButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        width: "70%",
        backgroundColor: lightTheme.theme.primary,
    },
    scanButtonText: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center",
    },

    /* Manual Input Button */
    manualButton: {
        width: 44,
        height: 44,
        backgroundColor: "rgba(0,0,0,0.7)",
        padding: 10,
        borderRadius: 20,
    },

    statusWrapper: { width: "100%", alignItems: "center" },
    statusText: { color: "black", paddingVertical: 8, fontWeight: "bold" },

    /* Manual Modal */
    manualModalOuter: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    manualModalInner: {
        backgroundColor: lightTheme.theme.screen || "#f5f5f5",
        borderRadius: 20,
        padding: 20,
        width: "100%",
    },
    modalCloseButton: {
        position: "absolute",
        top: 10,
        right: 10,
        padding: 8,
        zIndex: 100,
    },

    manualTitle: {
        fontSize: 18,
        fontWeight: "600",
        textAlign: "center",
        marginBottom: 15,
    },

    input: {
        borderWidth: 1,
        borderColor: lightTheme.theme.border || "#ccc",
        padding: 14,
        borderRadius: 10,
        backgroundColor: "white",
        marginBottom: 15,
    },
    guideBox: {
        position: "absolute",
        top: "25%",
        left: "5%",
        width: "90%",
        height: 200,
        borderWidth: 2,
        borderColor: "white",
        borderRadius: 10,
    },
});
