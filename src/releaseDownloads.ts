import {APP_VERSION} from "./i18n";

// Gateway bundled with this desktop release; its version is independent of the desktop number.
export const RELEASE_GATEWAY_VERSION="0.4.17";
export const RELEASE_DOWNLOAD_URL=`https://github.com/zayants/bms-data-platform/releases/tag/gateway-v${RELEASE_GATEWAY_VERSION}`;
export const RELEASE_DOWNLOAD_FILES={
  phone:`BMS-Gateway-${RELEASE_GATEWAY_VERSION}-Android.apk`,
  computer:`BMS-Data-Platform-${APP_VERSION}-Windows-x64.zip`,
};
