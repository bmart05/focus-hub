import { useCallback, useState } from "react";

export const useNotification = () => {
    const [permission, setPermission] = useState(Notification.permission);

    const requestPermission = useCallback(async () => {
        if(!("Notification" in window)) {
            console.log("This browser does not support desktop notifications"); //replace this with an alert
            return;
        }

        const result = await Notification.requestPermission();
        setPermission(result);
    }, []);

    const triggerNotification = useCallback((title, options) => {
        if(permission === "granted") {
            new Notification(title, options);
        }
    }, [permission]);

    return { permission, requestPermission, triggerNotification }
}