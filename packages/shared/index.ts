export interface NewEntry {
  name: string;
  message: string;
}

export interface Entry extends NewEntry {
  id: string;
  createdAt: string;
}
