import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHelth(): {ok: boolean} {
    return {ok: true};
  }
}
