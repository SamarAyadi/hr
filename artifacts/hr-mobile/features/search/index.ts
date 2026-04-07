export interface SearchFilter {
  availableOnly: boolean;
  seniorOnly: boolean;
  remoteOnly: boolean;
}

export const DEFAULT_SEARCH_FILTER: SearchFilter = {
  availableOnly: false,
  seniorOnly: false,
  remoteOnly: false,
};

export interface PersonResult {
  id: string;
  name: string;
  initials: string;
  gradColors: [string, string];
  title: string;
  years: string;
  location: string;
  followed: boolean;
  available: boolean;
}
