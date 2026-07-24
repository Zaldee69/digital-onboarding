import { beforeEach, describe, expect, it } from "vitest";
import { useOnboardingStore } from "@/store/useOnboardingStore";

describe("useOnboardingStore", () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset();
  });

  it("initializes with default values", () => {
    const state = useOnboardingStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.step1.namaPerusahaan).toBe("");
    expect(state.registrationId).toBe("");
  });

  it("can update and navigate steps", () => {
    const state = useOnboardingStore.getState();
    state.updateStep1({ namaPerusahaan: "Test Company" });
    state.nextStep();

    const nextState = useOnboardingStore.getState();
    expect(nextState.currentStep).toBe(2);
    expect(nextState.step1.namaPerusahaan).toBe("Test Company");
  });

  it("can select and remove packages", () => {
    const state = useOnboardingStore.getState();
    state.setSelectedPackage("essential", 2);
    state.removeSelectedPackage("essential");
    expect(state.step4.selectedPackages).toEqual({});
  });

  it("resets state correctly", () => {
    const state = useOnboardingStore.getState();
    state.updateStep1({ namaPerusahaan: "Test Company" });
    state.setRegistrationId("TNT-REG-TEST");
    state.reset();

    expect(state.currentStep).toBe(1);
    expect(state.registrationId).toBe("");
    expect(state.step1.namaPerusahaan).toBe("");
  });
});
