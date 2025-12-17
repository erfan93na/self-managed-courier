import { courierScanParcelLoading } from "@/openapi";
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import BarcodeScanner, { BarcodeScannerRef } from "../BarcodeScanner";

interface ScanLoadingParcelProps {
    onPress: () => void;
    orderDetails?: any;
    parcelCount: number;
    data?: { route_id: string };
}

// Define the methods that will be exposed to parent
export interface ScanLoadingParcelRef {
    open: () => void;
    close: () => void;
    toggle: () => void;
}

const ScanLoadingParcel = forwardRef<ScanLoadingParcelRef, ScanLoadingParcelProps>(
    function ScanLoadingParcel({ onPress, parcelCount, data }, ref) {
        const [remainingParcel, setRemainingParcel] = useState(parcelCount);
        const scannerRef = useRef<BarcodeScannerRef>(null);

        useEffect(() => {
            setRemainingParcel(parcelCount);
        }, [parcelCount]);

        const handleBarcodeScanned = async (barcode: string) => {
            if (!data?.route_id) return;
            try {
                const res = await courierScanParcelLoading({
                    body: { route_id: +data?.route_id, barcode },
                });
                if (res.data.remaining_parcel_to_load === 0) {
                    onPress();
                } else {
                    setRemainingParcel(res.data.remaining_parcel_to_load);
                }
            } catch (e) {
                console.log("sendParcelCodeError:", e);
                throw e;
            }
        };

        // Expose scanner methods to parent
        useImperativeHandle(ref, () => ({
            open: () => scannerRef.current?.open(),
            close: () => scannerRef.current?.close(),
            toggle: () => scannerRef.current?.toggle(),
        }));

        const statusText =
            remainingParcel !== undefined
                ? `${remainingParcel} remaining parcels to load`
                : undefined;

        return (
            <BarcodeScanner
                ref={scannerRef}
                onBarcodeScanned={handleBarcodeScanned}
                statusText={statusText}
            />
        );
    },
);

export default ScanLoadingParcel;
