export interface Asset {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: Date;
}
