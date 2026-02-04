import { useContext } from "react";
import { LocationContext } from "../components/LocationProvider";

export function useLocation() {
    return useContext(LocationContext);
}
