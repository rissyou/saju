import { describe, expect, it } from "vitest";
import { ALL_ILJU, getIlju, iljuOf, siblingsOf } from "@/lib/ilju";
import { ILJU_TEXT } from "@/lib/ilju/text";

const by = (hanja: string) => ALL_ILJU.find((i) => i.hanja === hanja)!;

describe("60일주 목록", () => {
  it("60개, 간지·주소·본문이 모두 고유", () => {
    expect(ALL_ILJU).toHaveLength(60);
    expect(ILJU_TEXT).toHaveLength(60);
    expect(new Set(ALL_ILJU.map((i) => i.hanja)).size).toBe(60);
    expect(new Set(ALL_ILJU.map((i) => i.slug)).size).toBe(60);
    expect(new Set(ILJU_TEXT.map((t) => t.image)).size).toBe(60);
    expect(new Set(ILJU_TEXT.map((t) => t.summary)).size).toBe(60);
  });
  it("60갑자 순서 (갑자 → 을축 → … → 계해)", () => {
    expect(ALL_ILJU[0].hangul).toBe("갑자");
    expect(ALL_ILJU[1].hangul).toBe("을축");
    expect(ALL_ILJU[59].hangul).toBe("계해");
  });
  it("주소는 영문 소문자와 하이픈", () => {
    for (const i of ALL_ILJU) expect(i.slug).toMatch(/^[a-z]+-[a-z]+$/);
    expect(getIlju("gap-ja")?.hangul).toBe("갑자");
    expect(getIlju("gyeong-sin")?.hanja).toBe("庚申");
    expect(getIlju("sin-yu")?.hanja).toBe("辛酉");
    expect(getIlju("nope")).toBeUndefined();
  });
  it("본문이 해당 일주와 짝이 맞다 (몇 개 표본)", () => {
    expect(by("戊辰").text.image).toContain("산");
    expect(by("庚辰").text.image).toContain("무쇠");
    expect(by("甲寅").text.image).toContain("나무");
    expect(by("癸亥").text.image).toContain("물");
    expect(by("丙午").text.image).toContain("태양");
  });
});

describe("12운성 (일간 기준 일지)", () => {
  it.each([
    ["甲子", "목욕"],
    ["丙寅", "장생"],
    ["甲寅", "건록"],
    ["乙卯", "건록"],
    ["丙午", "제왕"],
    ["壬子", "제왕"],
    ["庚辰", "양"],
    ["辛巳", "사"],
    ["乙丑", "쇠"],
    ["癸卯", "장생"],
    ["丁酉", "장생"],
    ["庚申", "건록"],
  ])("%s → %s", (hanja, stage) => {
    expect(by(hanja).stage).toBe(stage);
  });
});

describe("일지 십신·지장간·띠", () => {
  it("일지 십신", () => {
    expect(by("甲子").seatTenGod).toBe("정인");
    expect(by("甲午").seatTenGod).toBe("상관");
    expect(by("戊子").seatTenGod).toBe("정재");
    expect(by("庚午").seatTenGod).toBe("정관");
    expect(by("甲寅").seatTenGod).toBe("비견");
  });
  it("지장간", () => {
    expect(by("甲寅").hiddenStems.map((h) => h.hanja).join("")).toBe("戊丙甲");
    expect(by("甲子").hiddenStems.map((h) => h.hanja).join("")).toBe("壬癸");
    expect(by("甲戌").hiddenStems.map((h) => h.hanja).join("")).toBe("辛丁戊");
  });
  it("색과 띠", () => {
    expect(by("甲子").animalName).toBe("푸른 쥐");
    expect(by("丙午").animalName).toBe("붉은 말");
    expect(by("庚子").animalName).toBe("흰 쥐");
  });
});

describe("특징 태그", () => {
  it("간여지동 12개", () => {
    expect(ALL_ILJU.filter((i) => i.tags.includes("간여지동")).map((i) => i.hanja).sort()).toEqual(
      ["甲寅", "乙卯", "丙午", "丁巳", "戊辰", "戊戌", "己丑", "己未", "庚申", "辛酉", "壬子", "癸亥"].sort(),
    );
  });
  it("괴강·백호", () => {
    expect(by("庚辰").tags).toContain("괴강");
    expect(by("壬戌").tags).toEqual(expect.arrayContaining(["괴강", "백호"]));
    expect(by("戊辰").tags).toEqual(["간여지동", "괴강(일부 학파)", "백호"]);
    expect(ALL_ILJU.filter((i) => i.tags.includes("백호"))).toHaveLength(7);
  });
});

describe("연결", () => {
  it("같은 일간 일주 5개", () => {
    const s = siblingsOf(by("甲子"));
    expect(s).toHaveLength(5);
    expect(s.every((i) => i.stem.hanja === "甲")).toBe(true);
  });
  it("천간·지지로 찾기", () => {
    expect(iljuOf("庚", "辰")?.slug).toBe("gyeong-jin");
  });
});
