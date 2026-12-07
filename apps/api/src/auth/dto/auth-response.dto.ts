import { TEAM_ROLES, type TeamRole } from '@hayverse/shared';
import { ApiProperty } from '@nestjs/swagger';

// Response shapes are plain classes so the @nestjs/swagger CLI plugin (see
// nest-cli.json) can infer their schema from the TS types - only fields the
// plugin can't express (enums from `as const` arrays, free-form objects) get
// an explicit @ApiProperty.
export class AuthUserDto {
  id: string;
  username: string;
  firstName: string;
  lastName: string | null;

  @ApiProperty({ enum: TEAM_ROLES, enumName: 'TeamRole' })
  role: TeamRole;
}

export class AuthResponseDto {
  user: AuthUserDto;
  token: string;
}

export class MeResponseDto {
  user: AuthUserDto;
}
