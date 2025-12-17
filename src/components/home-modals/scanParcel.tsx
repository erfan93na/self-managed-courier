import { courierScanParcelDelivery } from "@/openapi";
import BarcodeScanner, { BarcodeScannerRef } from "@/src/components/BarcodeScanner";
import React, { forwardRef, useImperativeHandle, useRef } from "react";

interface ScanParcelProps {
    onPress: () => void;
    routeData?: { route_id: string };
}

// Methods exposed to parent
export interface ScanParcelRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

const ScanParcel = forwardRef<ScanParcelRef, ScanParcelProps>(function ScanParcel(
    { onPress, routeData },
    ref,
) {
    const scannerRef = useRef<BarcodeScannerRef>(null);

    const handleBarcodeScanned = async (barcode: string) => {
        if (!routeData?.route_id) return;
        try {
            await courierScanParcelDelivery({
                body: { route_id: +routeData?.route_id, barcode },
            });
            onPress();
        } catch (e) {
            console.log("sendParcelCodeError:", e);
            throw e;
        }
    };

    // expose open(), close(), toggle()
    useImperativeHandle(ref, () => ({
        open: () => scannerRef.current?.open(),
        close: () => scannerRef.current?.close(),
        toggle: () => scannerRef.current?.toggle(),
    }));

    return <BarcodeScanner ref={scannerRef} onBarcodeScanned={handleBarcodeScanned} />;
});

export default ScanParcel;
