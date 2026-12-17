"use client";

import { useGlobalStore } from "@/store/store";
import ClaimDetailsTab from "@/components/claim/ClaimDetailsTab";
import EstimateDetailsTab from "@/components/claim/EstimateDetailsTab";
import ApprovalDetailsTab from "@/components/claim/ApprovalDetailsTab";
import FinalDocumentsTab from "@/components/claim/FinalDocumentsTab";
import { Tab } from "@/interfaces/GlobalInterface";
import Image from "next/image";
import { formatDate } from "@/helpers/dateHelper";
import Claim, {
  CustomerDocuments,
  SettlementDetailsProps,
} from "@/interfaces/ClaimInterface";
import { addRemark, submitEstimate } from "@/services/claimService";
import ClaimActionsDropdown from "@/components/ClaimActionsDropdown";
import { useNotification } from "@/context/NotificationProvider";
import CustomerDocumentsTab from "@/components/claim/CustomerDocumentsTab";
import CancelledClaim from "@/components/claim/CancelledClaimTab";
import RejectedClaim from "@/components/claim/RejectedClaim";
import {
  getFilteredTabs,
  getStatusIcon,
  getTabStatus,
  hasNoidaShipmentPermission,
} from "@/helpers/globalHelper";
import SettlementDetailsTab from "@/components/claim/SettlementDetailsTab";
import RemarksComponent from "@/components/RemarksComponent";
import {
  initiateNoidaOfficeShipment,
  type ShipmentBuilderPayload,
} from "@/services/claimService";
import { useAuthStore } from "@/store/authStore";
import ShipmentBuilderModal from "@/components/shipment/ShipmentBuilderModal";
import ShippingTab from "@/components/claim/ShippingTab";
import { useEffect, useState } from "react";

interface ClaimDetailsProps {
  selectedClaim: Claim | null;
  shipmentActionsEnabled?: boolean;
}

const ClaimDetails: React.FC<ClaimDetailsProps> = ({
  selectedClaim,
  shipmentActionsEnabled = false,
}) => {
  const {
    activeTab,
    setActiveTab,
    setIsLoading,
    claimStatus,
    triggerClaimRefresh,
  } = useGlobalStore();
  const permissions = useAuthStore((state) => state.user.permissions ?? []);
  const { notifySuccess, notifyError } = useNotification();

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
  };

  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const [isShipmentModalOpen, setIsShipmentModalOpen] = useState(false);
  const canInitiateNoidaShipment = hasNoidaShipmentPermission(permissions);

  const handleNoidaShipmentConfirm = async (
    payload: ShipmentBuilderPayload,
  ) => {
    if (!selectedClaim?.id || !selectedClaim.office_shipment_eligible) {
      notifyError(
        selectedClaim?.office_shipment_ineligibility_reason ||
          "This claim is not eligible for Noida office shipment.",
      );
      return false;
    }

    try {
      setIsLoading(true);
      const response = await initiateNoidaOfficeShipment(
        Number(selectedClaim.id),
        payload,
      );

      if (!response?.success) {
        notifyError(response?.message || "Unable to initiate Noida office shipment.");
        return false;
      }

      triggerClaimRefresh();
      notifySuccess("Noida office shipment initiated successfully.");
      return true;
    } catch (error) {
      notifyError(
        error instanceof Error
          ? error.message
          : "Failed to initiate Noida office shipment.",
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const getEstimateSubmitErrorMessage = (payload: unknown): string | null => {
    if (!payload || typeof payload !== "object") {
      return null;
    }

    const response = payload as {
      message?: string;
      data?: {
        error_msg?:
          | string
          | Record<string, string[]>
          | Record<string, string>
          | null;
      };
    };

    const fieldError = response.data?.error_msg;

    if (fieldError && typeof fieldError === "object") {
      const claimedAmountError = fieldError.claimed_amount;

      if (Array.isArray(claimedAmountError) && claimedAmountError.length > 0) {
        return claimedAmountError[0];
      }

      if (
        typeof claimedAmountError === "string" &&
        claimedAmountError.length > 0
      ) {
        return claimedAmountError;
      }
    }

    if (typeof fieldError === "string" && fieldError.length > 0) {
      return fieldError;
    }

    return response.message ?? null;
  };

  const handleRemarksSubmit = async (remark: string) => {
    try {
      const response = await addRemark(
        Number(selectedClaim?.id),
        "Service Centre",
        remark,
      );

      if (!response) {
        notifyError("Failed to add remark. Please try again.");
      } else {
        triggerClaimRefresh();
        notifySuccess("Remark Added successfully!");
      }
    } catch (error) {
      console.error("Error Adding remark:", error);
      notifyError("An error occurred while adding the remark.");
    }
  };

  const baseTabs: Tab[] = selectedClaim
    ? getFilteredTabs(claimStatus, selectedClaim)
    : [];
  const hasShipping = Boolean(
    selectedClaim?.shipping_info ||
      selectedClaim?.customer_pickup_details ||
      selectedClaim?.dropoff_eligibility?.outboundPresent,
  );
  const filteredTabs: Tab[] = hasShipping
    ? [baseTabs[0], "Shipping", ...baseTabs.slice(1)]
    : baseTabs;
  const selectedClaimId = selectedClaim?.id;
  const activeTabIsAvailable = filteredTabs.includes(activeTab);

  useEffect(() => {
    if (selectedClaimId && !activeTabIsAvailable) {
      setActiveTab("Claim Details");
    }
  }, [activeTabIsAvailable, selectedClaimId, setActiveTab]);

  if (!selectedClaim) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-10">
        <h2 className="text-lg font-semibold">No Claim Selected</h2>
        <p className="text-gray-500">Please select a claim to view details.</p>
      </div>
    );
  }

  const claimData = {
    claimDate: formatDate(selectedClaim?.created_at),
    planType: selectedClaim?.product,
    imei: selectedClaim?.imei_number,
    coPay: {
      amount: Number(selectedClaim?.copayment_amount) || 0,
    },
    claimDetails: selectedClaim?.data?.inputs?.damage_details || "",
    service_centre_name: selectedClaim?.service_centre_name || "",
    damageDate:
      formatDate(String(selectedClaim?.data?.inputs?.damage_date)) || "",
    pickup_details: {
      is_tvs_claim: selectedClaim?.is_tvs_claim ?? false,
      customer_pickup_details: selectedClaim?.customer_pickup_details,
      pickup_photos: selectedClaim?.pickup_photos,
      pickup_video: selectedClaim?.pickup_video,
    },
    shipping_info: selectedClaim?.shipping_info,
    device_invoice: selectedClaim?.device_invoice ?? null,
    available_for_pickup: selectedClaim?.available_for_pickup,
  };

  const handleEstimateSubmit = async (
    formData: FormData,
    berConfirmation: boolean,
  ): Promise<"submitted" | "confirmation_required" | "failed"> => {
    try {
      setIsLoading(true);
      const response = await submitEstimate(selectedClaim?.id, formData);
      const apiPayload = response?.data as
        | {
            success?: boolean;
            message?: string;
            data?: {
              ber_confirmation_required?: boolean;
              error_msg?: unknown;
            };
          }
        | undefined;

      if (!response.success) {
        notifyError(response.error || "Failed to submit estimate!");
        return "failed";
      } else if (!response?.data?.success) {
        if (apiPayload?.data?.ber_confirmation_required) {
          if (!berConfirmation) return "confirmation_required";
          notifyError("BER eligibility changed. Please review the estimate and try again.");
          return "failed";
        }
        const errorMessage =
          getEstimateSubmitErrorMessage(apiPayload) ||
          "Failed to submit estimate!";
        notifyError(errorMessage);
        return "failed";
      } else {
        notifySuccess("Estimate Submitted Successfully!");
        triggerClaimRefresh();
        return "submitted";
      }
    } catch (error) {
      notifyError(`Failed to submit estimate! ${error}`);
      return "failed";
    } finally {
      setIsLoading(false);
    }
  };

  const cancelledData = {
    cancelledBy: selectedClaim?.cancelled_by,
    cancelledReason: selectedClaim?.cancellation_reason,
    copayAmount: selectedClaim?.copayment_amount,
    copayRefunded: selectedClaim?.copay_refunded,
    copayRefundedDate: selectedClaim?.copay_refunded_date,
    copayRefundedId: selectedClaim?.copay_refunded_id,
    copayRefundedAmount: selectedClaim?.copay_refunded_amount,
  };

  const rejectedData = {
    rejectedReason: selectedClaim?.rejection_reason,
    copayAmount: selectedClaim?.copayment_amount,
    copayRefunded: selectedClaim?.copay_refunded,
    copayRefundedDate: selectedClaim?.copay_refunded_date,
    copayRefundedId: selectedClaim?.copay_refunded_id,
    copayRefundedAmount: selectedClaim?.copay_refunded_amount,
  };

  const customerDocuments: CustomerDocuments = {
    aadharDocuments: {
      "76": selectedClaim?.documents?.["76"],
      documents: selectedClaim?.aadhar_photos,
    },
    bankDetails: selectedClaim?.documents?.["77"],
    panCard: selectedClaim?.documents?.["78"],
  };

  const settlementDetailsData: SettlementDetailsProps = {
    utr_number: selectedClaim?.utr_number ? selectedClaim?.utr_number : "N/A",
    payment_date: selectedClaim?.payment_date
      ? selectedClaim?.payment_date
      : "N/A",
    payment_amount: selectedClaim?.payment_amount
      ? selectedClaim?.payment_amount
      : "N/A",
  };

  return (
    <div className="w-full">
      <div className="py-3 px-8 flex items-center justify-between border-b bg-claimListBackground">
        <div className="flex items-start gap-3">
          <Image
            src="/images/chevron-down.svg"
            alt="chevron"
            width={20}
            height={20}
            className="cursor-pointer"
          />
          <div className="leading-[20px]">
            <div>
              <span className="text-xl font-bold">{selectedClaim.id} </span>
              <span className="text-base text-darkGray">
                / {selectedClaim.name}
              </span>
            </div>
            <p className="text-darkGray text-xs">
              {formatDate(selectedClaim.created_at)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            className="tooltip tooltip-bottom"
            data-tip="Remarks"
            onClick={() => setIsRemarksOpen(true)}
          >
            <Image
              src="/images/remarks-icon.svg"
              alt="Edit"
              width={24}
              height={24}
              className="cursor-pointer"
            />
          </button>
          {shipmentActionsEnabled &&
            canInitiateNoidaShipment &&
            selectedClaim?.office_shipment_eligible && (
            <button
              type="button"
              className="rounded-md border border-primaryBlue px-3 py-2 text-xs font-semibold text-primaryBlue hover:bg-primaryBlue hover:text-white transition-colors"
              onClick={() => setIsShipmentModalOpen(true)}
            >
              Initiate Shipment
            </button>
          )}
          <ClaimActionsDropdown />
        </div>
      </div>

      {/* Horizontal Tabs */}
      <div className="px-8 flex border-b gap-14 items-center overflow-auto md:overflow-visible">
        {filteredTabs.map((tab) => {
          const tabStatus = getTabStatus(tab, selectedClaim);
          const iconSrc = getStatusIcon(tabStatus);

          return (
            <button
              key={tab}
              className={`flex items-center py-6 justify-center text-base font-bold ${
                activeTab === tab
                  ? "border-b-2 border-primaryBlue text-black"
                  : "text-black"
              }`}
              onClick={() => handleTabChange(tab)}
            >
              {activeTab === tab && iconSrc && (
                <Image
                  src={iconSrc}
                  alt="Status Icon"
                  width={20}
                  height={20}
                  className="mr-2"
                />
              )}
              {tab}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="px-8 mt-6 overflow-scroll h-[80vh]">
        {activeTab === "Claim Details" && <ClaimDetailsTab data={claimData} />}
        {activeTab === "Shipping" && <ShippingTab data={claimData} />}
        {activeTab === "Estimate" && (
          <EstimateDetailsTab onSubmit={handleEstimateSubmit} />
        )}
        {activeTab === "Approval" && <ApprovalDetailsTab />}
        {activeTab === "Final Documents" && <FinalDocumentsTab />}
        {activeTab === "Customer Documents" && (
          <CustomerDocumentsTab
            documents={customerDocuments}
            accessoryOnly={selectedClaim?.customer_document_required === false}
          />
        )}
        {activeTab === "Cancelled" && <CancelledClaim data={cancelledData} />}
        {activeTab === "Rejected" && <RejectedClaim data={rejectedData} />}
        {activeTab === "Settlement Details" && (
          <SettlementDetailsTab data={settlementDetailsData} />
        )}
      </div>

      {/* remarks popup */}

      <RemarksComponent
        isOpen={isRemarksOpen}
        onClose={() => setIsRemarksOpen(false)}
        onSubmit={handleRemarksSubmit}
      />
      <ShipmentBuilderModal
        isOpen={isShipmentModalOpen}
        claims={selectedClaim?.office_shipment_eligible ? [selectedClaim] : []}
        onClose={() => setIsShipmentModalOpen(false)}
        onConfirm={handleNoidaShipmentConfirm}
      />

    </div>
  );
};

export default ClaimDetails;
