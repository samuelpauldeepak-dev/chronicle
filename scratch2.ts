import { z } from "zod";
const url = "https://pub-f7cb7078396540dc899672a52f2646a5.r2.dev/publishing_platform/123.png";
const s = z.string().url().optional().or(z.literal(""));
console.log(s.safeParse(url));
