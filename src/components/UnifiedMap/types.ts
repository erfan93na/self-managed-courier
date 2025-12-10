export interface UnifiedMapProps {
    userCoordinates: number[];               // [lon, lat]
    hubLocation: number[] | null;            // [lon, lat]
    coordinatesToHub: number[][] | null;
    route: number[][] | false;
    nextRoute: number[][] | null;
    routeList: boolean;
    coordinatesToDel: number[][] | null;
    zoomLevel: number;
    onSelectMarker: (coord: number[]) => void;
}
