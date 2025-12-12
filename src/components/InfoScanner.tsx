import {
    CameraType,
    CameraView,
    useCameraPermissions
} from 'expo-camera';
import React, {
    forwardRef,
    useImperativeHandle,
    useRef,
    useState
} from 'react';
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    View
} from 'react-native';

import CustomBottomSheet, { BottomSheetRef } from '@/src/components/CustomBottomSheet';
import { lightTheme } from '@/src/utils/theme';
import Button from './Button';

export interface InfoScannerRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface InfoScannerProps {
    onCaptured: (photoBase64: string | null) => Promise<void>;
    scanButtonText?: string;
}

const InfoScanner = forwardRef<InfoScannerRef, InfoScannerProps>(
    function InfoScanner(
        {
            onCaptured,
            scanButtonText = 'Scan Info',
        },
        ref
    ) {
        const [permission, requestPermission] = useCameraPermissions();
        const [facing] = useState<CameraType>('back');
        const [isSheetOpen, setIsSheetOpen] = useState(false);

        const bottomSheetRef = useRef<BottomSheetRef>(null);


        // public API
        useImperativeHandle(ref, () => ({
            open: () => bottomSheetRef.current?.open(),
            close: () => bottomSheetRef.current?.close(),
            toggle: () => bottomSheetRef.current?.toggle(),
        }));

        const cameraRef = useRef<CameraView>(null);

        const handleScan = async () => {
            if (!cameraRef.current) return;

            try {
                const photo = await cameraRef.current.takePictureAsync({ quality: 0.5, base64: true, shutterSound: false });
                onCaptured(photo.base64?.replace("data:image/png;base64,", "") ?? null)

            } catch (err) {
                console.warn(err);
            }
        };


        console.log(isSheetOpen)


        if (!permission) {
            return null;
        }

        // PERMISSION NOT GRANTED → must appear INSIDE the bottom sheet
        if (!permission.granted) {
            return (
                <CustomBottomSheet ref={bottomSheetRef} onOpen={() => setIsSheetOpen(true)}
                    onClose={() => setIsSheetOpen(false)} containerStyle={styles.sheetContainer}>
                    <View style={styles.permissionContainer}>
                        <Text style={styles.message}>We need your camera permission</Text>
                        <Button text="Grant Permission" onPress={requestPermission} />
                    </View>
                </CustomBottomSheet>
            );
        }
        return (
            <>
                <CustomBottomSheet ref={bottomSheetRef} onOpen={() => setIsSheetOpen(true)}
                    onClose={() => setIsSheetOpen(false)} containerStyle={[styles.sheetContainer, styles.sheetContainerGranted]}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={[styles.sheetContent]}
                    >
                        <View style={styles.sheetContentHeader}>


                            <View style={styles.sheetContentHeaderRow}>
                                <View style={styles.scanButtonWrapper}>
                                    <Button text={scanButtonText} onPress={handleScan} width="100%" />



                                </View> </View>
                        </View>

                        {/* CAMERA */}
                        <View style={styles.cameraContainer}>
                            {isSheetOpen && (
                                <CameraView
                                    ref={cameraRef}
                                    style={StyleSheet.absoluteFill}
                                    facing={facing}
                                    autofocus="on"
                                />

                            )}
                        </View>


                    </KeyboardAvoidingView>
                </CustomBottomSheet >


            </>
        );
    }
);

export default InfoScanner;
const windowWidth = Dimensions.get("window").width
const cameraNativeHeight = windowWidth * 4 / 3
const cameraViewHeight = Dimensions.get("window").height * .5
const paddingTop = cameraNativeHeight - cameraViewHeight
const sheetHeight = cameraViewHeight + paddingTop
const styles = StyleSheet.create({
    sheetContainer: {
        backgroundColor: "white",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        overflow: 'hidden',
    },
    sheetContainerGranted: {
        height: sheetHeight
    },
    sheetContent: {
        overflow: 'hidden',
        flex: 1,
    },
    sheetContentHeader: { paddingVertical: 10, paddingHorizontal: 20, height: paddingTop, position: 'absolute', width: "100%", top: 0, justifyContent: "center" },
    /* PERMISSION VIEW */
    sheetContentHeaderRow: { flexDirection: "row", gap: 15, alignItems: "center" },
    permissionContainer: {
        alignItems: 'center', padding: 20,

    },
    message: { textAlign: 'center', marginBottom: 10 },

    /* Camera */
    cameraContainer: {
        overflow: 'hidden',
        height: cameraViewHeight,
        position: "absolute", bottom: 0, left: 0, right: 0, top: paddingTop
    },
    camera: {
        flex: 1,
    },

    scanButtonWrapper: {
        alignItems: 'center', flex: 1
    },
    scanButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        width: "70%", backgroundColor: lightTheme.theme.primary

    },
    scanButtonText: {
        color: 'white',
        fontWeight: 'bold', textAlign: "center",
    },



});
