export type CampaignType = 'BANNER' | 'ADVERTISEMENT';

export interface Campaign {
  campaignId: string;
  title: string;
  subtitle: string;
  campaignType: CampaignType;
  webImageUrl: string;
  mobileImageUrl: string;
  linkUrl?: string;
  startDate: string;
  endDate: string;
  userGroupIds?: string[];
}
