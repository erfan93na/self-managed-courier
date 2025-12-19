import {
    OcrData,
    addressScanBase64,
    addressGetGeoLocation,
    v2OrdersCustomerCreateSingleOrder,
} from "@/openapi";
import { BottomSheetRef } from "@/src/components/CustomBottomSheet";
import InfoScanner, { InfoScannerRef } from "@/src/components/InfoScanner";
import { LoadingOverlay } from "@/src/components/LoadingOverlay";
import LocationPickerSheet from "@/src/components/LocationPickerSheet/LocationPickerSheet";
import { Button, DatePickerField, SelectField, TextField } from "@/src/components/ui-inputs";
import { useCourierStore } from "@/src/stores/useCourierStore";
import { OrderFormData, OrderType } from "@/src/types";
import { MaterialIcons } from "@expo/vector-icons";
import {
    compareAsc,
    format,
    isAfter,
    isWithinInterval,
    parse,
    setHours,
    setMinutes,
    setSeconds,
} from "date-fns";
import { toZonedTime } from "date-fns-tz";
import Drawer from "expo-router/drawer";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Toast } from "toastify-react-native";

export default function AddOrderScreen() {
    const { fetchCourierProfile, fetchTimezone, profile, timezone } = useCourierStore();
    const { control, handleSubmit, setValue, reset } = useForm<OrderFormData>({
        defaultValues: {
            parcel_type: OrderType.Regular,
            expected_delivery_date: new Date(),
            time_window_earliest: new Date(),
            time_window_latest: new Date(),
        },
    });
    const scannerRef = useRef<InfoScannerRef>(null);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [isFetchingOcr, setIsFetchingOcr] = useState(false);
    const insets = useSafeAreaInsets();
    useEffect(() => {
        if (!timezone) fetchTimezone();
        fetchCourierProfile();
    }, []);
    useEffect(() => {
        if (!profile?.shifts || !timezone) return;

        const now = new Date();

        const shifts = profile.shifts
            .map((s) => {
                const start = toZonedTime(parse(s.start_time, "HH:mm:ss", now), timezone);
                const end = toZonedTime(parse(s.finish_time, "HH:mm:ss", now), timezone);
                return { ...s, start, end };
            })
            .sort((a, b) => compareAsc(a.start, b.start));

        const activeShift = shifts.find((s) =>
            isWithinInterval(now, { start: s.start, end: s.end }),
        );

        if (activeShift) {
            setValue("time_window_earliest", activeShift.start);
            setValue("time_window_latest", activeShift.end);
            return;
        }

        const upcomingShift = shifts.find((s) => isAfter(s.start, now));

        if (upcomingShift) {
            setValue("time_window_earliest", upcomingShift.start);
            setValue("time_window_latest", upcomingShift.end);
            return;
        }

        // 3️⃣ Default fallback (08:00 → 17:00)
        const defaultStart = setSeconds(setMinutes(setHours(now, 8), 0), 0);
        const defaultEnd = setSeconds(setMinutes(setHours(now, 17), 0), 0);

        setValue("time_window_earliest", defaultStart);
        setValue("time_window_latest", defaultEnd);
    }, [profile]);

    const onSubmit = async (data: OrderFormData) => {
        if (!profile) return;
        try {
            await v2OrdersCustomerCreateSingleOrder({
                path: profile,
                body: {
                    parcel_type: data.parcel_type,
                    barcode: data.barcode,
                    lat: data.lat,
                    lon: data.lon,
                    address: data.street,
                    postal_code: data.postal_code,
                    city: data.city,
                    country: data.country,
                    recipient_first_name: data.recipient_first_name,
                    recipient_last_name: data.recipient_last_name ?? "",
                    recipient_email: data.recipient_email,
                    recipient_phone: data.recipient_phone,
                    expected_delivery_date: format(data.expected_delivery_date, "yyyy-MM-dd"),
                    time_window_earliest: format(data.time_window_earliest, "HH:mm"),
                    time_window_latest: format(data.time_window_latest, "HH:mm"),
                    is_return: false,
                },
            }); // Show success toast
            Toast.success("Order submitted successfully!");

            // Reset form
            reset({ parcel_type: OrderType.Regular });
        } catch (e) {
            Toast.error("Something Wrong!");
        }
    };

    const handleScanResult = async (base64: string | null) => {
        if (!base64) return;
        try {
            setIsFetchingOcr(true);
            const res = await addressScanBase64({ body: { image: base64 } });
            if (res.status === 200 && res.data?.data) {
                const parsedData = res.data.data;
                const fieldsMapping: { [key in keyof OrderFormData]: keyof OcrData | null } = {
                    recipient_first_name: "recipient_first_name",
                    recipient_last_name: "recipient_last_name",
                    recipient_phone: "recipient_phone",
                    recipient_email: "recipient_email",
                    postal_code: "postal_code",

                    city: "city",
                    country: "country",
                    street: "street",
                    barcode: "barcode",
                    lat: "extracted_lat",
                    lon: "extracted_lon",
                    expected_delivery_date: null,
                    parcel_type: null,
                    time_window_earliest: null,
                    time_window_latest: null,
                };
                Object.entries(fieldsMapping).forEach(
                    ([field, ocrField]) =>
                        ocrField &&
                        parsedData[ocrField] !== null &&
                        setValue(field as keyof OrderFormData, parsedData[ocrField]),
                );
            }
        } catch (err) {
            console.warn(err);
        } finally {
            setIsFetchingOcr(false);
            setIsScannerOpen(false);
            scannerRef.current?.close();
        }
    };
    const street = useWatch({ control, name: "street" });
    const city = useWatch({ control, name: "city" });
    const postalCode = useWatch({ control, name: "postal_code" });
    const country = useWatch({ control, name: "country" });
    const lat = useWatch({ control, name: "lat" });
    const lon = useWatch({ control, name: "lon" });

    const geoDebounceTimer = useRef<number | null>(null);

    useEffect(() => {
        if (!street || !country) return;

        const getGeolocation = async () => {
            try {
                const res = await addressGetGeoLocation({
                    body: {
                        street,
                        city: city || null,
                        postal_code: postalCode || null,
                        country,
                    },
                });

                if (res.status === 200 && res.data?.success) {
                    const { latitude, longitude } = res.data.data.coordinate;

                    setValue("lat", latitude, { shouldDirty: true });
                    setValue("lon", longitude, { shouldDirty: true });
                }
            } catch (e) {
                console.warn("Address resolve failed", e);
            }
        };

        if (geoDebounceTimer.current) clearTimeout(geoDebounceTimer.current);
        geoDebounceTimer.current = setTimeout(getGeolocation, 500);

        return () => {
            if (geoDebounceTimer.current) clearTimeout(geoDebounceTimer.current);
        };
    }, [street, city, postalCode, country, setValue]);
    const locationSheetRef = useRef<BottomSheetRef>(null);

    const toggleLocationPicker = () => {
        locationSheetRef.current?.toggle();
    };
    return (
        <>
            <Drawer.Screen
                options={{
                    headerRight: () => (
                        <View style={{ flexDirection: "row", gap: 10, marginHorizontal: 6 }}>
                            <TouchableOpacity
                                onPress={() => {
                                    setIsScannerOpen((prev) => !prev);
                                    scannerRef.current?.toggle();
                                }}
                            >
                                <MaterialIcons
                                    name={isScannerOpen ? "close" : "document-scanner"}
                                    size={28}
                                    color="#fff"
                                />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={toggleLocationPicker}>
                                <MaterialIcons name="location-on" size={28} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    ),
                }}
            />
            <View
                style={{
                    flex: 1,
                    paddingBottom: insets.bottom + 20,
                    paddingHorizontal: 20,
                }}
            >
                <ScrollView contentContainerStyle={[{ paddingBottom: 20 }]}>
                    <Controller
                        control={control}
                        name="parcel_type"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <SelectField
                                label="Parcel Type"
                                options={Object.values(OrderType).map((v) => ({
                                    label: v,
                                    value: v,
                                }))}
                                selectedValue={field.value}
                                onValueChange={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="barcode"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Barcode"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="lat"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Latitude"
                                keyboardType="numeric"
                                value={field.value?.toString()}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="lon"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Longitude"
                                keyboardType="numeric"
                                value={field.value?.toString()}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="postal_code"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Postal Code"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="street"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Street"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="city"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="City"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="country"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Country"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="recipient_first_name"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Recipient First Name"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="recipient_last_name"
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Recipient Last Name"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="recipient_email"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Recipient Email"
                                keyboardType="email-address"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="recipient_phone"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => (
                            <TextField
                                label="Recipient Phone"
                                keyboardType="phone-pad"
                                value={field.value}
                                onChangeText={field.onChange}
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="expected_delivery_date"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => {
                            // Ensure field.value is always a Date
                            const dateValue = field.value;
                            return (
                                <DatePickerField
                                    label="Expected Delivery Date"
                                    value={dateValue}
                                    onChange={(date) => date && field.onChange(date)}
                                    error={fieldState.error?.message}
                                />
                            );
                        }}
                    />
                    <Controller
                        control={control}
                        name="time_window_earliest"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => {
                            const dateValue = field.value;
                            return (
                                <DatePickerField
                                    mode="time"
                                    label="Time Window Earliest"
                                    value={dateValue}
                                    onChange={(date) => date && field.onChange(date)}
                                    error={fieldState.error?.message}
                                />
                            );
                        }}
                    />
                    <Controller
                        control={control}
                        name="time_window_latest"
                        rules={{ required: "Required" }}
                        render={({ field, fieldState }) => {
                            const dateValue = field.value;
                            return (
                                <DatePickerField
                                    mode="time"
                                    label="Time Window Latest"
                                    value={dateValue}
                                    onChange={(date) => date && field.onChange(date)}
                                    error={fieldState.error?.message}
                                />
                            );
                        }}
                    />
                </ScrollView>
                <Button title="Submit Order" onPress={handleSubmit(onSubmit)} />

                <InfoScanner ref={scannerRef} onCaptured={handleScanResult} />
                <LocationPickerSheet
                    ref={locationSheetRef}
                    initialCoordinate={lat && lon ? [lon, lat] : undefined}
                    onConfirm={(lat, lon) => {
                        setValue("lat", lat, { shouldDirty: true });
                        setValue("lon", lon, { shouldDirty: true });
                        locationSheetRef.current?.close();
                    }}
                />

                {isFetchingOcr && <LoadingOverlay />}
            </View>
        </>
    );
}
