import { ApiProperty } from '@nestjs/swagger';

export class PresetDto {
  id: string;
  entityType: string;
  ownerId: string | null;
  name: string;

  @ApiProperty({
    description:
      'Verbatim frontend node params for this entity type - see data/presets.ts',
    type: 'object',
    additionalProperties: true,
  })
  snapshot: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}
