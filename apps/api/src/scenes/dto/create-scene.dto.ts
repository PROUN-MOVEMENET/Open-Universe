import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { TIMELINE_TRACKS, type TimelineTrack } from '@hayverse/shared';

export class CreateSceneDto {
  @ApiProperty({ example: 'Сцена 1' })
  @IsString()
  title: string;

  @ApiPropertyOptional({
    description: 'Media ref (s3:<uuid>) of the scene cover; null clears it',
    type: String,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  coverRef?: string | null;

  @ApiPropertyOptional({
    description:
      'Clip start on the film timeline, seconds (0 when omitted on create)',
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  timelineStart?: number;

  @ApiPropertyOptional({
    description:
      'Clip duration on the film timeline, seconds (5 when omitted on create)',
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  timelineDuration?: number;

  @ApiPropertyOptional({
    enum: TIMELINE_TRACKS,
    enumName: 'TimelineTrack',
    description: 'Timeline track (1 when omitted on create)',
  })
  @IsIn(TIMELINE_TRACKS)
  @IsOptional()
  timelineTrack?: TimelineTrack;

  // Deliberately untyped beyond "is an object" - this is a verbatim copy of
  // the frontend's still-evolving in-memory scene graph shape (nodes/edges),
  // not a schema this API should own or validate deeply. See GraphContext.tsx.
  @ApiPropertyOptional({
    description:
      'Verbatim frontend scene graph shape ({ nodes, edges }) - see GraphContext.tsx',
    type: 'object',
    additionalProperties: true,
  })
  @IsObject()
  @IsOptional()
  graph?: Record<string, unknown>;

  @ApiPropertyOptional({
    description:
      'Nullable until AuthModule/UsersModule exist - no owner is assigned yet',
  })
  @IsUUID()
  @IsOptional()
  ownerId?: string;
}
