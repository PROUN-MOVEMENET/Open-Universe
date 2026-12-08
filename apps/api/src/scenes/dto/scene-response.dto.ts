import { ApiProperty } from '@nestjs/swagger';
import { TIMELINE_TRACKS, type TimelineTrack } from '@hayverse/shared';

export class SceneDto {
  id: string;
  ownerId: string | null;
  title: string;

  @ApiProperty({ type: String, nullable: true })
  coverRef: string | null;

  timelineStart: number;
  timelineDuration: number;

  @ApiProperty({ enum: TIMELINE_TRACKS, enumName: 'TimelineTrack' })
  timelineTrack: TimelineTrack;

  @ApiProperty({
    description:
      'Verbatim frontend scene graph shape ({ nodes, edges }) - see GraphContext.tsx',
    type: 'object',
    additionalProperties: true,
  })
  graph: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}
