export type ReviewStatus = 'unreviewed' | 'necessary' | 'unnecessary';

export interface Receipt {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  items: string[];
  status: ReviewStatus;
  image?: string;
}
