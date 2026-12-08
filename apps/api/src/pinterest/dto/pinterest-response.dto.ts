export class PinterestAuthorizeResponseDto {
  url: string;
}

export class PinterestConnectionStatusDto {
  connected: boolean;
  pinterestUsername?: string;
}

export class PinterestBoardDto {
  id: string;
  name: string;
}

export class PinterestBoardsResponseDto {
  boards: PinterestBoardDto[];
}

export class PinterestPinDto {
  id: string;
  title: string;
  image: string;
}

export class PinterestPinsResponseDto {
  pins: PinterestPinDto[];
}
