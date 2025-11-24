export interface Email {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string; // Can be HTML
  preview: string;
  date: string; // ISO string
  read: boolean;
  folder: 'inbox' | 'sent' | 'junk';
  avatarColor?: string;
}

export interface UserProfile {
  emailAddress: string;
  createdAt: number;
}

export type ViewState = 'inbox' | 'sent' | 'junk';
