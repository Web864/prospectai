/** Shared by the support form (client) and the API (server); keep it free of server imports. */
export const supportTopics = {
  support: 'Product help',
  analysis: 'A failed or wrong analysis',
  billing: 'Billing or plans',
  privacy: 'Privacy, data access or account deletion',
  other: 'Something else',
} as const;

export type SupportTopic = keyof typeof supportTopics;
