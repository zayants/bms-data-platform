import {describe,it,expect} from "vitest";
import {existsSync,readFileSync} from "node:fs";
import {APP_VERSION,translator} from "./i18n";
import {RELEASE_DOWNLOAD_FILES,RELEASE_GATEWAY_VERSION,RELEASE_DOWNLOAD_URL} from "./releaseDownloads";

describe("compatibility download instructions",()=>{
  it("names the actual desktop and gateway release files",()=>{
    const packageJson=JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8"));
    expect(packageJson.version).toBe(APP_VERSION);
    expect(RELEASE_DOWNLOAD_FILES.computer).toBe(`BMS-Data-Platform-${APP_VERSION}-Windows-x64.zip`);
    expect(RELEASE_DOWNLOAD_FILES.phone).toBe(`BMS-Gateway-${RELEASE_GATEWAY_VERSION}-Android.apk`);
    expect(RELEASE_DOWNLOAD_URL).toBe(`https://github.com/zayants/bms-data-platform/releases/tag/gateway-v${RELEASE_GATEWAY_VERSION}`);
  });
  const androidRoot=new URL("../../android-gateway/",import.meta.url);
  it.skipIf(!existsSync(new URL("app/build.gradle.kts",androidRoot)))("matches the Android source when available",()=>{
    const androidConfig=readFileSync(new URL("app/build.gradle.kts",androidRoot),"utf8");
    expect(androidConfig.match(/versionName\s*=\s*"([^"]+)"/)?.[1]).toBe(RELEASE_GATEWAY_VERSION);
    const service=readFileSync(new URL("app/src/main/kotlin/com/zayants/bmsgateway/GatewayService.kt",androidRoot),"utf8");
    const activity=readFileSync(new URL("app/src/main/kotlin/com/zayants/bmsgateway/MainActivity.kt",androidRoot),"utf8");
    expect(service).toContain(RELEASE_DOWNLOAD_FILES.computer);
    expect(activity).toContain(RELEASE_DOWNLOAD_URL);
  });
  it("provides translated installation instructions in every supported language",()=>{
    for(const language of ["en","ru","uk"] as const){
      const t=translator(language);
      for(const key of ["compatibilityDownloadTitle","compatibilityPhoneFile","compatibilityComputerFile","compatibilityDownloadHint"] as const)expect(t(key).length).toBeGreaterThan(10);
      if(language!=="en")expect(t("compatibilityDownloadHint")).not.toBe(translator("en")("compatibilityDownloadHint"));
    }
  });
});
