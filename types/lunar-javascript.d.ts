// lunar-javascript는 타입 정의를 제공하지 않으므로, 이 프로젝트에서 쓰는 API만 선언한다.
declare module "lunar-javascript" {
  export class Solar {
    static fromYmdHms(y: number, m: number, d: number, h: number, mi: number, s: number): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getSecond(): number;
    getLunar(): Lunar;
    toYmd(): string;
    toYmdHms(): string;
  }

  export class Lunar {
    /** 윤달은 month를 음수로 넘긴다. 존재하지 않는 날짜면 예외를 던진다. */
    static fromYmdHms(y: number, m: number, d: number, h: number, mi: number, s: number): Lunar;
    getSolar(): Solar;
    getYear(): number;
    /** 윤달이면 음수 */
    getMonth(): number;
    getDay(): number;
    getEightChar(): EightChar;
    getNextJie(wholeDay?: boolean): JieQi;
    getPrevJie(wholeDay?: boolean): JieQi;
  }

  export class EightChar {
    /** 1: 23시부터 다음 날(조자시), 2: 23~24시는 당일(야자시) */
    setSect(sect: 1 | 2): void;
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
  }

  export class JieQi {
    getName(): string;
    getSolar(): Solar;
  }
}
