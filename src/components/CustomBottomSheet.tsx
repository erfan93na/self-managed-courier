import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface BottomSheetRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

interface CustomBottomSheetProps {
    children: React.ReactNode;
    containerStyle?: StyleProp<ViewStyle>;
    onOpen?: () => void;
    onClose?: () => void;
}

const CustomBottomSheet = forwardRef<BottomSheetRef, CustomBottomSheetProps>(
    function CustomBottomSheet({ children, containerStyle, onOpen, onClose }, ref) {
        const bottomSheetRef = useRef<BottomSheet>(null);
        const isOpen = useRef(false);
        const insets = useSafeAreaInsets();

        const triggerOpen = () => {
            if (!isOpen.current) {
                isOpen.current = true;
                onOpen?.();
            }
        };

        const triggerClose = () => {
            if (isOpen.current) {
                isOpen.current = false;
                onClose?.();
            }
        };

        useImperativeHandle(ref, () => ({
            open: () => {
                bottomSheetRef.current?.expand();
                triggerOpen();
            },
            close: () => {
                bottomSheetRef.current?.close();
                triggerClose();
            },
            toggle: () => {
                if (isOpen.current) {
                    bottomSheetRef.current?.close();
                    triggerClose();
                } else {
                    bottomSheetRef.current?.expand();
                    triggerOpen();
                }
            },
        }));

        return (
            <BottomSheet
                ref={bottomSheetRef}
                index={-1}
                handleComponent={null}
                backgroundStyle={{ backgroundColor: 'transparent' }}
                enablePanDownToClose={false}
                enableHandlePanningGesture={false}
                enableContentPanningGesture={false}
                bottomInset={insets.bottom}
                onChange={(index) => {
                    if (index === -1) {
                        triggerClose();
                    } else {
                        triggerOpen();
                    }
                }}
            >
                <BottomSheetView style={containerStyle}>
                    {children}
                </BottomSheetView>
            </BottomSheet>
        );
    }
);

export default CustomBottomSheet;
