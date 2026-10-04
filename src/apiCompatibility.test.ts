import { describe, expect, it } from "vitest";
import { addClientCompatibility, gatewayCompatibilityIssue } from "./apiCompatibility";
import {APP_VERSION} from "./i18n";

describe("gateway compatibility", () => {
  it("adds the required protocol to API requests", () => {
    expect(addClientCompatibility("http://phone/api/v1/snapshot")).toBe(`http://phone/api/v1/snapshot?clientApi=3&clientVersion=${APP_VERSION}`);
    expect(addClientCompatibility("http://phone/api/v1/history?from=1")).toBe(`http://phone/api/v1/history?from=1&clientApi=3&clientVersion=${APP_VERSION}`);
  });

  it("accepts only the matching protocol", () => {
    expect(gatewayCompatibilityIssue({compatibilityId:3,gatewayVersion:"0.4.13"})).toBeNull();
    expect(gatewayCompatibilityIssue({compatibilityId:4,gatewayVersion:"0.4.13"})?.gatewayVersion).toBe("0.4.13");
    expect(gatewayCompatibilityIssue({ compatibilityId: 3, apiVersion: 3 })).toBeNull();
    expect(gatewayCompatibilityIssue({ apiVersion: 1 })?.kind).toBe("phone-too-old");
    expect(gatewayCompatibilityIssue({ compatibilityId: 4 })?.kind).toBe("phone-too-new");
    expect(gatewayCompatibilityIssue({})?.received).toBeNull();
  });
});
