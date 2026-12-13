import { z } from "zod";
import { DATE_MAX, NAME_MAX, TEXT_MAX } from "../card/layout";

/** Designul cartonașului, ca în `print_design_valid` (006). */
export const cardDesignSchema = z.object({
  variant: z.enum(["clasic", "amuzant", "varstnici"]),
  name: z.string().trim().min(1).max(NAME_MAX),
  date: z.string().trim().max(DATE_MAX),
  text: z.string().trim().max(TEXT_MAX),
});
