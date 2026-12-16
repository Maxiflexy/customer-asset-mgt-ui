export interface LogSupportTicket {
  title: string;
  description: string;
}

export interface GetSupportSettings {
  contact: {
    phoneNumber: string;
    emailAddress: string;
  };
  socialLinks: {
    twitter: string;
    linkedin: string;
    facebook: string;
    instagram: string;
    whatsapp: string;
  };
}
