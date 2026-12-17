"use client";

import { useState } from "react";
import { useGlobalStore } from "@/store/store";
import CreateDropoffModal from "@/components/CreateDropoffModal";

const ClaimDropoffAction = () => {
  const selectedClaim = useGlobalStore((state) => state.selectedClaim);
  const [showDropoffModal, setShowDropoffModal] = useState(false);

  if (selectedClaim?.dropoff_eligibility?.eligible !== true) {
    return null;
  }

  return (
    <div className="col-span-2 mt-2 flex flex-wrap items-center justify-between gap-4 border border-dashed border-gray-300 px-4 py-5">
      <div>
        <p className="text-sm font-semibold text-[#1f2937]">
          Return shipment not created
        </p>
        <p className="mt-1 text-sm text-gray-600">
          Create a drop-off shipment to deliver the device to the customer.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setShowDropoffModal(true)}
        className="rounded-md bg-primaryBlue px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
      >
        Create Drop-off
      </button>
      {showDropoffModal && (
        <CreateDropoffModal onClose={() => setShowDropoffModal(false)} />
      )}
    </div>
  );
};

export default ClaimDropoffAction;
