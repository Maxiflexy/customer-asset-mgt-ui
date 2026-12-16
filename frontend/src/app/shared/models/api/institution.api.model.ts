export interface NameEnquiryDto {
  bankCode: string;
  accountNumber: string;
}

export interface GetBanksResponse {
  bankName: string;
  bankCode: string;
}

export interface NameEnquiryResponse {
  accountName: string;
  accountNumber: string;
  bankCode: string;
  fee: number;
  paymentProvider: string;
}
