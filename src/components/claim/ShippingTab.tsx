"use client";

import { useState } from "react";
import Image from "next/image";
import { ClaimDetailsProps } from "@/interfaces/ClaimInterface";
import { useGlobalStore } from "@/store/store";
import GalleryPopup from "@/components/ui/GalleryPopup";
import TrackPopup from "@/components/TrackPopup";
import CreateDropoffModal from "@/components/CreateDropoffModal";

const Value = ({ label, value }: { label: string; value?: string | number | null }) => (
  <div>
    <h4 className="text-xs text-gray-500">{label}</h4>
    <p className="text-sm font-semibold break-words">{value || "N/A"}</p>
  </div>
);

const Receipt = ({ url, name }: { url?: string | null; name: string }) => {
  if (!url) return null;

  return (
    <div>
      <h4 className="mb-2 text-xs text-gray-500">Shipment Receipt</h4>
      <a
        href={url}
        download={name}
        target="_blank"
        rel="noreferrer"
        className="inline-flex border border-[#EEEEEE] bg-inputBg p-1"
      >
        <Image src="/images/pdf-icon.svg" alt="Shipment receipt" width={30} height={50} />
      </a>
    </div>
  );
};

const ShippingTab: React.FC<ClaimDetailsProps> = ({ data }) => {
  const { selectedClaim } = useGlobalStore();
  const [trackingAwb, setTrackingAwb] = useState<string | null>(null);
  const [showDropoffModal, setShowDropoffModal] = useState(false);
  const shipping = data.shipping_info;
  const hasOutbound = Boolean(
    shipping?.shipment_outbound_order_id || shipping?.shipment_outbound_awb_number,
  );
  const hasInbound = Boolean(
    shipping?.shipment_inbound_order_id || shipping?.shipment_inbound_awb_number,
  );
  const canCreateDropoff = selectedClaim?.dropoff_eligibility?.eligible === true;

  const track = (awb?: string | null) => {
    if (awb) setTrackingAwb(String(awb));
  };

  if (!shipping && !canCreateDropoff) {
    return (
      <div className="py-12 text-center text-sm text-gray-500">
        No shipping information is available for this claim.
      </div>
    );
  }

  return (
    <div className="space-y-8 text-[#515151]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5e7eb] pb-5">
        <div>
          <h2 className="text-xl font-semibold text-[#1f2937]">Shipping Details</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track the customer pickup and return delivery legs for this claim.
          </p>
        </div>
      </div>

      {hasOutbound && shipping && (
        <section className="border-b border-[#e5e7eb] pb-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[#1f2937]">Outbound Shipment</h3>
              <p className="text-sm text-gray-500">Customer address → Service Centre</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {shipping.shipment_outbound_status || "Initiated"}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-6">
              <Value label="Pickup Address" value={shipping.shipment_customer_address_line_one} />
              <Value label="Nearest Landmark" value={shipping.shipment_customer_address_landmark} />
              <Value label="Pincode" value={shipping.shipment_customer_pincode} />
              <Value label="Alternate Mobile Number" value={shipping.shipment_customer_alternate_phone} />
            </div>
            <div className="space-y-6">
              <Value label="AWB Number" value={shipping.shipment_outbound_awb_number} />
              <Value label="Courier" value={shipping.shipment_outbound_courier_name} />
              <Value label="Scheduled Date" value={shipping.shipment_pickup_scheduled_date} />
              <div className="flex flex-wrap items-center gap-3">
                {shipping.shipment_outbound_awb_number && (
                  <button
                    type="button"
                    onClick={() => track(shipping.shipment_outbound_awb_number)}
                    className="rounded-md bg-primaryBlue px-4 py-2 text-sm font-semibold text-white"
                  >
                    Track
                  </button>
                )}
                <Receipt
                  url={shipping.shipment_outbound_label_data}
                  name={`pickup-shipping-receipt${shipping.shipment_claim_id}.pdf`}
                />
              </div>
            </div>
          </div>
          {shipping.pickup_photos && shipping.pickup_photos.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-2 text-xs text-gray-500">Pickup Images</h4>
              <GalleryPopup images={shipping.pickup_photos} allowRemoval={true} />
            </div>
          )}
        </section>
      )}

      {(hasInbound || canCreateDropoff) && shipping && (
        <section>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[#1f2937]">Inbound Shipment</h3>
              <p className="text-sm text-gray-500">Service Centre → Customer</p>
            </div>
            {hasInbound && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {shipping.shipment_inbound_status || "Initiated"}
              </span>
            )}
          </div>
          {hasInbound ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-6">
                <Value label="Delivery Address" value={shipping.shipment_delivery_address_line_one} />
                <Value label="Nearest Landmark" value={shipping.shipment_delivery_address_landmark} />
                <Value label="Pincode" value={shipping.shipment_delivery_pincode} />
                <Value label="Alternate Mobile Number" value={shipping.shipment_delivery_alternate_phone} />
              </div>
              <div className="space-y-6">
                <Value label="AWB Number" value={shipping.shipment_inbound_awb_number} />
                <Value label="Courier" value={shipping.shipment_inbound_courier_name} />
                <Value label="Scheduled Date" value={shipping.shipment_delivery_scheduled_date} />
                <div className="flex flex-wrap items-center gap-3">
                  {shipping.shipment_inbound_awb_number && (
                    <button
                      type="button"
                      onClick={() => track(shipping.shipment_inbound_awb_number)}
                      className="rounded-md bg-primaryBlue px-4 py-2 text-sm font-semibold text-white"
                    >
                      Track
                    </button>
                  )}
                  <Receipt
                    url={shipping.shipment_inbound_label_data}
                    name={`delivery-shipping-receipt${shipping.shipment_claim_id}.pdf`}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-dashed border-gray-300 px-4 py-5">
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
            </div>
          )}
        </section>
      )}

      {trackingAwb && (
        <TrackPopup awb={trackingAwb} onClose={() => setTrackingAwb(null)} />
      )}
      {showDropoffModal && (
        <CreateDropoffModal onClose={() => setShowDropoffModal(false)} />
      )}
    </div>
  );
};

export default ShippingTab;
