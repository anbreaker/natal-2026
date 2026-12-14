/** Where greeting opens are counted; null when the project has no store configured. */
export interface OpenStore {
  record(id: string, openedAt: Date): Promise<void>;
}
