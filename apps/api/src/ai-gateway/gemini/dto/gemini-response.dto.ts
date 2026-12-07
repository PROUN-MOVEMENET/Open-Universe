import { ApiProperty } from '@nestjs/swagger';

export class GeminiModelInfoDto {
  id: string;
  displayName?: string;
}

export class GeminiModelsResponseDto {
  models: GeminiModelInfoDto[];
}

export class GeminiTextResponseDto {
  text: string | null;
}

// POST /ai/gemini/imagen answers 200 either way - `ok: false` (RAI safety
// filter) is a normal result, not an error. Two schemas joined by `oneOf` in
// the controller, so the generated client type stays a discriminated union.
export class ImagenSuccessDto {
  @ApiProperty({ type: Boolean, enum: [true] })
  ok: true;

  dataUrl: string;
}

export class ImagenFilteredDto {
  @ApiProperty({ type: Boolean, enum: [false] })
  ok: false;

  reason?: string;
}

export class NanoBananaResponseDto {
  @ApiProperty({
    description: 'First of dataUrls - kept for clients that predate dataUrls',
  })
  dataUrl: string;
  dataUrls: string[];
}

export class LyriaResponseDto {
  dataUrl: string;
}

export class JobAcceptedResponseDto {
  @ApiProperty({ description: 'Poll GET /ai/jobs/:id with it' })
  jobId: string;
}
