import {
  HIGGSFIELD_JOB_STATUSES,
  type HiggsfieldJobStatus,
} from '@hayverse/shared';
import { ApiProperty } from '@nestjs/swagger';

export class AiJobDto {
  id: string;
  ownerId: string | null;
  provider: string;
  kind: string;

  @ApiProperty({ enum: HIGGSFIELD_JOB_STATUSES, enumName: 'AiJobStatus' })
  status: HiggsfieldJobStatus;

  @ApiProperty({
    description: 'Provider-specific result payload, set once completed',
    type: 'object',
    additionalProperties: true,
    nullable: true,
  })
  result: Record<string, unknown> | null;

  error: string | null;
  createdAt: Date;
  updatedAt: Date;
}
