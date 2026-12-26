import {
  DocumentItem,
  pickupTrackingInterface,
} from "@/interfaces/GlobalInterface";

export default interface Claim {
  id: number;
  name: string;
  status: string;
  date: string;
  estimated_date: string;
  srn?: string;
  followUp?: string;
  time?: string;
  created_at: string;
  product: string;
  imei_number: string;
  copayment_amount: string | number;
  data?: {
    inputs?: {
      damage_details?: string;
      estimate_details?: string;
      date_of_damage?: string;
      damage_date?: string;
      job_sheet_number?: string;
      corrected_job_sheet_number?: string;
      job_sheet_mismatch_reason?: string;
      previous_job_sheet_number?: string | null;
      job_sheet_correction_repair_invoice_detail_id?: number | string | null;
      job_sheet_correction_repair_invoice_document_id?: number | string | null;
    };
    replacement_imei?: string;
    imei_update_reason?: string;
    replacement_payment?: {
      replace_payment_successful: boolean;
      replace_razorpay_order_id: string;
      replace_payment_link: string;
      replace_payment_link_create_date: string;
      replace_amount: number;
    };
    accessory_provided?: string | boolean;
    ber_settle?: {
      device_collected?: string | boolean | null;
      accessory_provided?: string | boolean | null;
      submitted_at?: string | null;
      submitted_by?: string | number | null;
      submitted_by_type?: string | null;
    };
  };
  claimed_amount?: string;
  job_sheet_number?: string;
  estimate_job_sheet_number?: string | null;
  corrected_job_sheet_number?: string | null;
  active_job_sheet_number?: string | null;
  job_sheet_mismatch_reason?: string | null;
  job_sheet_mismatch_reasons?: string[];
  repair_invoice_job_sheet_number?: string | null;
  repair_invoice_job_sheet_error?: string | null;
  repair_invoice_job_sheet_matched?: boolean | null;
  repair_invoice_validation_rules?: Record<string, unknown> | null;
  imei_changed?: boolean;
  is_imei_updated?: boolean;
  new_imei_number?: string | null;
  imei_update_reason?: string | null;
  mobile_damage_photos?: File[];
  documents?: {
    "15"?: DocumentItem;
    "73"?: DocumentItem;
    "16"?: DocumentItem;
    "74"?: DocumentItem;
    "75"?: DocumentItem;
    "76"?: DocumentItem;
    "77"?: DocumentItem;
    "78"?: DocumentItem;
    "82"?: DocumentItem;
  };
  approved_amount?: string;
  approval_date?: string;
  repair_amount?: number;
  repair_payment_successful?: boolean;
  repair_payment_link?: string;
  repair_razorpay_order_id?: string;
  cancellation_reason?: string;
  cancelled_by?: string;
  revisable?: boolean;
  cancellable?: boolean;
  is_rejected?: boolean;
  rejection_reason?: string;
  service_centre_id: number;
  service_centre_name: string;
  service_centre_mobile?: string;
  service_centre_email?: string;
  service_centre_state_id?: number | null;
  service_centre_city?: string;
  service_centre_pincode?: string;
  service_centre_state?: string;
  service_centre_address?:
    | string
    | {
        address_line_1?: string;
        address_line_2?: string | null;
      }
    | null;
  aadhar_photos?: string[];
  utr_number?: string;
  payment_date?: string;
  payment_amount?: string;
  plan_number?: string;
  plan_start_date?: string;
  plan_end_date?: string;
  model_name?: string;
  model_price?: string | number;
  invoice_amount?: string | number;
  copay_refunded?: boolean;
  copay_refunded_date?: string;
  copay_refunded_id?: string;
  copay_refunded_amount?: string | number;
  isActionRequired?: boolean;
  claim_type?: string;
  is_tvs_claim?: boolean;
  is_ber_repair_enable?: boolean;
  can_choose_ber_repair?: boolean;
  customer_pickup_details: CustomerPickupDetails | null;
  pickup_photos: string[] | null;
  pickup_video: string | null;
  pickup_tracking?: null | pickupTrackingInterface;
  shipping_receipt?: null | string;
  repaired_mobile_images?: string[] | null;
  shipping_info?: ShippingInfo | null;
  final_documents?: string;
  device_invoice?: string | null;
  available_for_pickup?: boolean;
  special_case?: boolean;
  dropoff_eligibility?: {
    eligible: boolean;
    reason: string;
    outboundPresent: boolean;
    inboundPresent: boolean;
  };
  pos?: string;
  customer_document_required?: boolean;
  additional_documents?: AdditionalDocumentsBySource;
  show_device_replacement_section?: boolean;
  is_duplicate?: boolean;
  office_shipment_eligible?: boolean;
  office_shipment_ineligibility_reason?: string | null;
  office_shipment?: OfficeShipmentInfo | null;
}

export interface OfficeShipmentInfo {
  id: number;
  batch_id?: number | null;
  batch_ref?: string | null;
  claim_id?: number;
  status: string;
  order_id?: string | null;
  awb_number?: string | null;
  courier_id?: string | null;
  courier_name?: string | null;
  label_path?: string | null;
  source_state_id?: number | null;
  source_state_name?: string | null;
  destination_name?: string | null;
  destination_state_name?: string | null;
  payload?: {
    source?: Partial<ShipmentAddressSnapshot>;
    source_address?: Partial<ShipmentAddressSnapshot>;
    destination?: Partial<ShipmentAddressSnapshot>;
    [key: string]: unknown;
  } | null;
  error_message?: string | null;
  package_claim_ids?: number[];
  package_claim_count?: number;
  package_claims?: OfficeShipmentPackageClaim[];
  is_bulk_package?: boolean;
  tracking_current_status?: string | null;
  tracking_refreshed_at?: string | null;
  initiated_at?: string | null;
  processed_at?: string | null;
}

export interface OfficeShipmentPackageClaim {
  id: number;
  customer_name?: string;
  status?: string;
}

export interface ShipmentAddressSnapshot {
  address_title?: string;
  service_centre_id?: number | null;
  state_id?: number | null;
  name?: string;
  phone?: string;
  alternate_phone?: string;
  email?: string;
  address_line_one?: string;
  address_line_two?: string;
  pincode?: string;
  city?: string;
  state?: string;
}

export interface AdditionalDocumentItem {
  name: string;
  code: string | null;
  custom: string | null;
  files: string[];
  created_at?: string | null;
  uploaded_at_formatted?: string | null;
  validated_at_formatted?: string | null;
}

/** Service center API returns only final and customer; estimate is omitted. */
export interface AdditionalDocumentsBySource {
  final: AdditionalDocumentItem[];
  customer: AdditionalDocumentItem[];
}

export interface AdditionalDocumentSubType {
  id: number;
  name: string;
  code: string;
}

export interface ClaimDetailsProps {
  data: {
    claimDate: string;
    planType: string;
    imei: string;
    coPay: {
      amount: string | number;
    };
    claimDetails?: string;
    service_centre_name: string;
    damageDate?: string;
    pickup_details?: {
      is_tvs_claim?: boolean;
      customer_pickup_details: CustomerPickupDetails | null;
      pickup_photos: string[] | null;
      pickup_video: string | null;
    };
    shipping_info?: ShippingInfo | null;
    device_invoice?: string | null;
    available_for_pickup?: boolean;
  };
}

export interface ClaimResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    claims: Claim[];
    totalCount?: number;
  };
}

export interface CustomerDocuments {
  aadharDocuments: {
    "76": DocumentItem | undefined;
    documents: string[] | undefined;
  };
  bankDetails: DocumentItem | undefined;
  panCard: DocumentItem | undefined;
}

export interface CustomerDocumentsTabProps {
  documents: CustomerDocuments;
  accessoryOnly?: boolean;
}

export interface SettlementDetailsProps {
  utr_number: string;
  payment_date: string;
  payment_amount: string;
}

export interface CustomerPickupDetails {
  id: number;
  claim_id: number;
  imei_number: string;
  pickup_address: string;
  pickup_landmark: string;
  pickup_alternate_mobile: number;
  pickup_pincode: number;
  created_at: string;
  updated_at: string;
}

export interface RepairedMobileSectionProps {
  repairedMobilePhotos: File[];
  setRepairedMobilePhotos: (files: File[]) => void;
  reuploadMobile: boolean;
  setReuploadMobile: (value: boolean) => void;
  repairMobilePhotoError: boolean;
  setRepairMobilePhotoError?: (value: boolean) => void;
  isInvalidRepairMobilePhoto: boolean;
  isInvalidRepairMobilePhotoReason: string;
  isInvalidRepairMobilePhotoStatus: boolean | null;
  finalDocuments: {
    repairMobilePhoto: string[] | null;
    repairMobilePhotoDateInfo?: DocumentItem | null;
  };
  isMinThreeRepairImageRequired: boolean;
  isSubmitDisabledByDeviceReplacement?: boolean;
  deviceReplacement?: {
    is_imei_updated: boolean;
    new_imei_number?: string;
    imei_update_reason?: string;
  };
}

export interface FinalDocumentsSectionProps {
  repairInvoice: File[] | undefined;
  replacementReceipt: File[];
  handleRepairInvoiceUpload: (files: File[]) => void;
  handleReplacementReceiptUpload: (files: File[]) => void;
  reuploadFinalDocs: boolean;
  isInvalidRepairInvoice: boolean;
  isInvalidRepairInvoiceReason: string;
  isInvalidRepairInvoiceStatus: boolean | null;
  isValidRepairInvoice: boolean;
  isInvalidReplacementReceipt: boolean;
  isInvalidReplacementReceiptReason: string;
  isInvalidReplacementReceiptStatus: boolean | null;
  isValidReplacementReceipt: boolean;
  isImeiChanged?: boolean;
  showReplacementReceiptSection?: boolean;
  finalDocuments: {
    repairInvoiceImage: string;
    replacementReceiptImage: string;
    isImeiChanged: boolean;
    repairInvoiceDateInfo?: DocumentItem | null;
    replacementReceiptDateInfo?: DocumentItem | null;
  };
  repairInvoiceError: boolean;
  replacementReceiptError: boolean;
  isRepairInvoiceJobSheetMismatch?: boolean;
  isRepairInvoiceExtracting?: boolean;
  repairInvoiceExtractStatus?: "success" | "warning" | "error" | null;
  repairInvoiceExtractMessage?: string | null;
  repairInvoiceJobSheetError?: string | null;
  estimateJobSheetNumber?: string | null;
  repairInvoiceJobSheetNumber?: string | null;
  jobSheetMismatchReason?: string;
  setJobSheetMismatchReason?: (value: string) => void;
  newJobSheetNumber?: string;
  setNewJobSheetNumber?: (value: string) => void;
  jobSheetMismatchReasonError?: string | null;
  newJobSheetNumberError?: string | null;
  jobSheetMismatchReasons?: readonly string[];
}

export interface DocumentErrorAlertsProps {
  isInvalidRepairInvoice: boolean;
  isInvalidRepairMobilePhoto: boolean;
  isInvalidReplacementReceipt: boolean;
  isImeiChanged: boolean;
  showRepairInvoiceError: boolean;
  showRepairMobilePhotoError: boolean;
  showReplacementReceiptError: boolean;
  repairInvoiceError: boolean;
  repairMobilePhotoError: boolean;
  replacementReceiptError: boolean;
  isInvalidRepairInvoiceReason: string;
  isInvalidRepairMobilePhotoReason: string;
  isInvalidReplacementReceiptReason: string;
  setShowRepairInvoiceError: (value: boolean) => void;
  setShowRepairMobilePhotoError: (value: boolean) => void;
  setShowReplacementReceiptError: (value: boolean) => void;
}

export interface DocumentActionButtonsProps {
  reuploadFinalDocs: boolean;
  showReuploadButton: boolean;
  finalDocuments: {
    repairInvoiceImage: string;
    replacementReceiptImage: string;
    isImeiChanged: boolean;
    repairInvoiceDateInfo?: DocumentItem | null;
    replacementReceiptDateInfo?: DocumentItem | null;
  };
  isImeiChanged: boolean;
  setReuploadFinalDocs: (value: boolean) => void;
  beginFinalDocumentsReupload?: () => void;
  handleSubmit: () => void;
  isFinalDocValid?: boolean;
  /** When true, Submit is disabled (e.g. device replaced Yes but New IMEI missing/invalid) */
  isSubmitDisabledByDeviceReplacement?: boolean;
  isSubmitDisabledByJobSheetMismatch?: boolean;
  isRepairInvoiceJobSheetMismatch?: boolean;
  isRepairInvoiceValid?: boolean;
  isRepairInvoiceExtracting?: boolean;
}

export interface FinalDocumentsViewProps {
  finalDocuments: {
    repairInvoiceImage?: string;
    repairMobilePhoto: string[] | null;
    replacementReceiptImage: string;
    isImeiChanged: boolean;
    newImei?: string;
    shipmentReceipt?: string;
    repairInvoiceDateInfo?: DocumentItem | null;
    repairMobilePhotoDateInfo?: DocumentItem | null;
    replacementReceiptDateInfo?: DocumentItem | null;
  };
}

export interface ShipmentDetailsSectionProps {
  isValidRepairMobilePhoto: boolean;
  repairedMobilePhotos: File[];
}

export interface EstimateDetailsTabProps {
  onSubmit: (formData: FormData) => void;
}

export interface ShippingInfo {
  shipment_id: number;
  shipment_claim_id: number;
  shipment_imei_number: string;
  shipment_model_name: string;
  shipment_issue_description: string;
  shipment_status: string;
  shipment_customer_id: number;
  shipment_customer_name: string;
  shipment_customer_phone: string;
  shipment_customer_alternate_phone: string;
  shipment_customer_email: string;
  shipment_customer_address_line_one: string;
  shipment_customer_address_landmark: string;
  shipment_customer_pincode: string;
  shipment_customer_city: string;
  shipment_customer_state: string;

  shipment_outbound_order_id: string;
  shipment_outbound_awb_number: string;
  shipment_outbound_courier_id: string;
  shipment_outbound_courier_name: string;
  shipment_outbound_warehouse_id: string;
  shipment_outbound_label_data: string;
  shipment_outbound_status: string;
  shipment_pickup_scheduled_date: string;

  shipment_inbound_order_id: string;
  shipment_inbound_awb_number: string;
  shipment_inbound_courier_id: string;
  shipment_inbound_courier_name: string;
  shipment_inbound_warehouse_id: string;
  shipment_inbound_label_data: string;
  shipment_inbound_status: string;

  shipment_delivery_scheduled_date: string;
  shipment_delivery_address_line_one: string;
  shipment_delivery_address_landmark: string;
  shipment_delivery_pincode: string;
  shipment_delivery_city: string;
  shipment_delivery_state: string;
  shipment_delivery_phone: string;
  shipment_delivery_alternate_phone: string;

  shipment_service_center_address_title: string;
  shipment_service_center_address_line_one: string;
  shipment_service_center_pin_code: string;
  shipment_service_center_city: string;
  shipment_service_center_state: string;
  shipment_service_center_phone: string;
  shipment_service_center_email: string;

  pickup_photos: string[];
}
