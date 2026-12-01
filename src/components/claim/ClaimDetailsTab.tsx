"use client";

import { ClaimDetailsProps } from "@/interfaces/ClaimInterface";
import Image from "next/image";

const ClaimDetailsTab: React.FC<ClaimDetailsProps> = ({ data }) => {
  // const handleDownload = async (fileUrl: string): Promise<void> => {
  //   try {
  //     const response = await fetch(fileUrl);
  //     if (!response.ok) throw new Error("Failed to fetch file");

  //     const blob = await response.blob();
  //     const parts = fileUrl.split(".");
  //     const lastPart = parts.pop();
  //     const ext = lastPart ? lastPart.split("?")[0] : "pdf";

  //     const fileName = `device_purchase_invoice.${ext}`;

  //     const blobUrl = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = blobUrl;
  //     link.download = fileName;
  //     document.body.appendChild(link);
  //     link.click();
  //     link.remove();
  //     window.URL.revokeObjectURL(blobUrl);
  //   } catch (error) {
  //     console.error("Download failed:", error);
  //     alert("Unable to download file. Please try again later.");
  //   }
  // };

  const handleDownload = (fileUrl: string) => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = ""; // browser auto-detects filename
    link.target = "_blank"; // optional
    link.click();
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-8">
          {/* Claim Date */}
          <div>
            <h4 className="text-xs text-gray-500">Claim Date</h4>
            <p className="text-sm font-semibold">{data.claimDate}</p>
          </div>

          {/* Damage Date */}
          <div>
            <h4 className="text-xs text-gray-500">Damage Date</h4>
            <p className="text-sm font-semibold">{data.damageDate}</p>
          </div>

          {/* Plan Type */}
          <div>
            <h4 className="text-xs text-gray-500">Plan Type</h4>
            <p className="text-sm font-semibold">{data.planType}</p>
          </div>

          {/* Claim Details */}
          <div>
            <h4 className="text-xs text-gray-500">Claim Details</h4>
            <p className="text-sm text-gray-700">{data.claimDetails}</p>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* IMEI */}
          <div>
            <h4 className="text-xs text-gray-500">IMEI</h4>
            <p className="text-sm font-semibold">{data.imei}</p>
          </div>

          {/* Co-pay */}
          <div>
            <h4 className="text-xs text-gray-500">Copay Amount</h4>
            <p className="text-sm font-semibold">₹ {data.coPay.amount} </p>
          </div>

          {/* prefered service center */}
          <div>
            <h4 className="text-xs text-gray-500">Service Centre Name</h4>
            <p className="text-sm font-semibold">{data.service_centre_name} </p>
          </div>

          {/* Device purchase invoice */}
          {data?.device_invoice && (
            <div>
              <h4 className="text-xs text-gray-500">Device Purchase Invoice</h4>
              <p className="text-sm font-semibold">
                <button
                  onClick={() => handleDownload(data?.device_invoice ?? "")}
                  className="tooltip tooltip-bottom bg-inputBg border border-[#EEEEEE] p-[5px]"
                  data-tip="Download Device Purchase Invoice"
                >
                  <Image
                    src="/images/pdf-icon.svg"
                    alt="Device Purchase Invoice"
                    width={30}
                    height={50}
                    className="h-[100%]"
                  />
                </button>
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ClaimDetailsTab;
