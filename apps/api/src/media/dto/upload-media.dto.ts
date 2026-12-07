import { MEDIA_ASSET_KINDS, type MediaAssetKind } from '@hayverse/shared';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

export class UploadMediaDto {
  @ApiPropertyOptional({
    description:
      'Defaults to "uploaded" - pass "generated" for AI-generated media (AiGatewayModule).',
    enum: MEDIA_ASSET_KINDS,
  })
  @IsIn(MEDIA_ASSET_KINDS)
  @IsOptional()
  kind?: MediaAssetKind;
}
