import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Period, TransactionType } from './domainTokens';

export type RootStackParamList = {
  Home: undefined;
  AddTransaction: { categoryId?: number; type?: TransactionType } | undefined;
  AddCategory: { type: TransactionType };
  CreateCategory: { type?: TransactionType; fromTransaction?: boolean };
  ModifyCategory: { categoryId: number };
  Accounts: undefined;
  CreateAccount: undefined;
  ModifyAccount: { accountId: number };
  Categories: undefined;
  Transactions: { categoryId?: number; type?: TransactionType; period?: Period; startDate?: string; endDate?: string; tagIds?: number[] } | undefined;
  AllTransactions: undefined;
  TransactionDetails: { transactionId: number };
  ModifyTransaction: { transactionId: number };
  Settings: undefined;
  SettingsAppearance: undefined;
  SettingsRegional: undefined;
  SettingsPersonalization: undefined;
  SettingsData: undefined;
  Tags: undefined;
  CreateTag: undefined;
  ModifyTag: { tagId: number };
  Comments: undefined;
  ModifyComment: { comment: string };
  Photos: undefined;
  Recurring: undefined;
  CreateRecurring: undefined;
  ModifyRecurring: { ruleId: number };
};

export const ROUTES = {
  home: 'Home',
  addTransaction: 'AddTransaction',
  addCategory: 'AddCategory',
  createCategory: 'CreateCategory',
  modifyCategory: 'ModifyCategory',
  accounts: 'Accounts',
  createAccount: 'CreateAccount',
  modifyAccount: 'ModifyAccount',
  categories: 'Categories',
  transactions: 'Transactions',
  allTransactions: 'AllTransactions',
  transactionDetails: 'TransactionDetails',
  modifyTransaction: 'ModifyTransaction',
  settings: 'Settings',
  settingsAppearance: 'SettingsAppearance',
  settingsRegional: 'SettingsRegional',
  settingsPersonalization: 'SettingsPersonalization',
  settingsData: 'SettingsData',
  tags: 'Tags',
  createTag: 'CreateTag',
  modifyTag: 'ModifyTag',
  comments: 'Comments',
  modifyComment: 'ModifyComment',
  photos: 'Photos',
  recurring: 'Recurring',
  createRecurring: 'CreateRecurring',
  modifyRecurring: 'ModifyRecurring',
} as const satisfies Record<string, keyof RootStackParamList>;

export type NavigationProp<RouteName extends keyof RootStackParamList> =
  NativeStackNavigationProp<RootStackParamList, RouteName>;
