"use client";

import { useState } from "react";
import { ProgressSteps } from "@/components/layout/ProgressSteps";
import { Step1CompanyData } from "@/components/steps/step1";
import { Step2Documents } from "@/components/steps/step2";
import { Step3PicAdmin } from "@/components/steps/step3";
import { Step4Approval } from "@/components/steps/step4";
import { TnCModal } from "@/components/modals/TnCModal";
import { OrderSummaryModal } from "@/components/modals/OrderSummaryModal";
import { TotalPriceModal } from "@/components/modals/TotalPriceModal";
import { SuccessModal } from "@/components/modals/SuccessModal";
import { ConfirmationPage } from "@/components/ConfirmationPage";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { generateRegistrationId } from "@/lib/utils";

type ModalState = "none" | "tnc" | "summary" | "total" | "success";

export default function RegisterPage() {
  const { currentStep, setStep, setRegistrationId } = useOnboardingStore();
  const [modal, setModal] = useState<ModalState>("none");
  const [done, setDone] = useState(false);

  const handleStepClick = (step: number) => {
    if (step <= currentStep) setStep(step);
  };

  // Step 4 submit → TnC modal
  const handleStep4Submit = () => setModal("tnc");

  // TnC agree → Order Summary
  const handleTnCAgree = () => setModal("summary");

  // Order Summary next → Total Price
  const handleSummaryNext = () => setModal("total");

  // Total Price confirm → Success
  const handleConfirmPayment = () => {
    setRegistrationId(generateRegistrationId());
    setModal("success");
  };

  // Success close → Confirmation page
  const handleSuccessClose = () => {
    setModal("none");
    setDone(true);
  };

  if (done) {
    return (
      <main className="min-h-screen bg-gray-50 pt-2">
        <ConfirmationPage />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <ProgressSteps currentStep={currentStep} onStepClick={handleStepClick} />

      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        {/* key forces remount → triggers CSS step-enter animation */}
        <div key={currentStep} className="step-enter">
          {currentStep === 1 && <Step1CompanyData />}
          {currentStep === 2 && <Step2Documents />}
          {currentStep === 3 && <Step3PicAdmin />}
          {currentStep === 4 && <Step4Approval onSubmit={handleStep4Submit} />}
        </div>
      </div>

      {/* Modal chain: TnC → Summary → Total → Success */}
      <TnCModal
        open={modal === "tnc"}
        onClose={() => setModal("none")}
        onAgree={handleTnCAgree}
      />
      <OrderSummaryModal
        open={modal === "summary"}
        onClose={() => setModal("tnc")}
        onNext={handleSummaryNext}
      />
      <TotalPriceModal
        open={modal === "total"}
        onClose={() => setModal("summary")}
        onConfirm={handleConfirmPayment}
      />
      <SuccessModal
        open={modal === "success"}
        onClose={handleSuccessClose}
      />
    </main>
  );
}
