import { MEDIA_ASSET_KINDS, type MediaAssetKind } from '@hayverse/shared';
import { ApiProperty } from '@nestjs/swagger';

export class MediaAssetDto {
  id: string;
  ownerId: string | null;

  @ApiProperty({ enum: MEDIA_ASSET_KINDS, enumName: 'MediaAssetKind' })
  kind: MediaAssetKind;

  storageKey: string;
  mimeType: string;

  @ApiProperty({
    description: 'bigint column - the pg driver returns it as a string',
  })
  sizeBytes: string;

  createdAt: Date;

  @ApiProperty({ description: 'Public URL of the object in R2' })
  url: string;
}
