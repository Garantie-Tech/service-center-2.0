"use client";

import { FormEvent, useEffect, useState } from "react";
import { useGlobalStore } from "@/store/store";
import { createDropoffShipment } from "@/services/claimService";
import { useNotification } from "@/context/NotificationProvider";

type Props = { onClose: () => void };

const CreateDropoffModal = ({ onClose }: Props) => {
  const { selectedClaim, setIsLoading, triggerClaimRefresh } = useGlobalStore();
  const { notifySuccess, notifyError } = useNotification();
  const shipment = selectedClaim?.shipping_info;
  const [differentAddress, setDifferentAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    address: shipment?.shipment_customer_address_line_one ?? "",
    landmark: shipment?.shipment_customer_address_landmark ?? "",
    pincode: shipment?.shipment_customer_pincode ?? "",
    city: shipment?.shipment_customer_city ?? "",
    state: shipment?.shipment_customer_state ?? "",
    phone: shipment?.shipment_customer_phone ?? "",
    alternate_phone: shipment?.shipment_customer_alternate_phone ?? "",
  });

  useEffect(() => {
    const customer = selectedClaim?.shipping_info;
    if (!customer) return;
    setForm({
      address: customer.shipment_customer_address_line_one ?? "",
      landmark: customer.shipment_customer_address_landmark ?? "",
      pincode: customer.shipment_customer_pincode ?? "",
      city: customer.shipment_customer_city ?? "",
      state: customer.shipment_customer_state ?? "",
      phone: customer.shipment_customer_phone ?? "",
      alternate_phone: customer.shipment_customer_alternate_phone ?? "",
    });
  }, [selectedClaim]);

  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedClaim) return;
    setSubmitting(true);
    setIsLoading(true);
    try {
      const response = await createDropoffShipment(selectedClaim.id, {
        delivery_address_line_one: form.address,
        delivery_address_landmark: form.landmark,
        delivery_pincode: form.pincode,
        delivery_city: form.city,
        delivery_state: form.state,
        delivery_phone: form.phone,
        delivery_alternate_phone: form.alternate_phone,
      });
      if (!response.success) {
        notifyError(response.error ?? "Unable to schedule drop-off shipment.");
        return;
      }
      notifySuccess("Drop-off shipment scheduled successfully.");
      triggerClaimRefresh();
      onClose();
    } catch (error) {
      notifyError(`Unable to schedule drop-off shipment: ${error}`);
    } finally {
      setSubmitting(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
      <form onSubmit={submit} className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">Create Drop-off</h2>
          <button type="button" onClick={onClose} className="text-2xl text-gray-500">×</button>
        </div>
        <label className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={differentAddress}
            onChange={(event) => setDifferentAddress(event.target.checked)}
          />
          Is delivery address different?
        </label>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {([
            ["pincode", "Pincode"],
            ["address", "Address"],
            ["landmark", "Landmark"],
            ["city", "City"],
            ["state", "State"],
            ["phone", "Mobile"],
            ["alternate_phone", "Alternate Mobile"],
          ] as const).map(([key, label]) => (
            <label key={key} className="text-xs text-gray-600">
              {label}
              <input
                required={key !== "landmark" && key !== "alternate_phone"}
                value={form[key]}
                readOnly={!differentAddress}
                onChange={(event) => update(key, event.target.value)}
                className="mt-1 h-10 w-full rounded border border-gray-300 px-2 text-sm read-only:bg-gray-100"
              />
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded border px-4 py-2 text-sm">Cancel</button>
          <button disabled={submitting} className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {submitting ? "Scheduling…" : "Schedule Drop-off"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateDropoffModal;
