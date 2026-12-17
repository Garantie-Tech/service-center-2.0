"use client";

import React from "react";
import ClaimDropoffAction from "@/components/claim/ClaimDropoffAction";

interface RejectedClaimProps {
  data: {
    rejectedReason: string | undefined;
    copayAmount?: string | number;
    copayRefunded?: boolean;
    copayRefundedDate?: string;
    copayRefundedId?: string;
    copayRefundedAmount?: string | number;
  };
}

const RejectedClaim: React.FC<RejectedClaimProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-2 gap-y-8 pb-[100px]">
      {/*Reason */}
      <div>
        <p className="text-gray-500 text-xs">Reason</p>
        <p className="font-bold text-sm">{data?.rejectedReason}</p>
      </div>

      {/* Copay Refunded date */}
      {data?.copayRefundedDate && (
        <div>
          <p className="text-gray-500 text-xs">Copay Refund Date</p>
          <p className="font-bold text-sm">{data?.copayRefundedDate}</p>
        </div>
      )}

      {/* is Copay refunded */}
      {!data?.copayRefunded && (
        <div>
          <p className="text-gray-500 text-xs">Copay Refund Status</p>
          <p className="font-bold text-sm">
            {Number(data?.copayAmount) > 0 ? "Pending" : "Not Applicable"}
          </p>
        </div>
      )}

      {/* Copay Refunded id */}
      {data?.copayRefundedId && (
        <div>
          <p className="text-gray-500 text-xs">Copay Refund Id</p>
          <p className="font-bold text-sm">{data?.copayRefundedId}</p>
        </div>
      )}

      {/* Copay Refunded amount */}
      {data?.copayRefundedAmount && (
        <div>
          <p className="text-gray-500 text-xs">Copay Refund Amount</p>
          <p className="font-bold text-sm">₹ {data?.copayRefundedAmount}</p>
        </div>
      )}

      <ClaimDropoffAction />
    </div>
  );
};

export default RejectedClaim;
