export type IconSetName<T extends { glyphMap: Record<string, any> }> = keyof T["glyphMap"];

export enum OrderType {
    Regular = "regular",
    Eco = "eco",
    Large = "large",
    Cold = "cold",
}

export interface OrderFormData {
    parcel_type: string;
    barcode: string;
    lat?: number;
    lon?: number;
    address?: string;
    postal_code?: string;
    city?: string;
    country?: string;
    service_time?: number;
    time_window_earliest: Date;
    time_window_latest: Date;
    recipient_first_name: string;
    recipient_last_name?: string;
    recipient_email: string;
    recipient_phone: string;
    expected_delivery_date: Date;
}
