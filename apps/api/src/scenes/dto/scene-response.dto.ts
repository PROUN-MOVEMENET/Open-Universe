import { ApiProperty } from '@nestjs/swagger';

export class SceneDto {
  id: string;
  ownerId: string | null;
  title: string;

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
