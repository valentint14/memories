import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const captureException = vi.fn();
vi.mock("@sentry/nextjs", () => ({ captureException: (e: unknown): void => void captureException(e) }));

const rpc = vi.fn();
vi.mock("../../lib/supabase/server", () => ({ serverSupabase: () => Promise.resolve({ rpc }) }));

const { publicPricing } = await import("../../lib/pricing");

const row = (months: number, amount_minor: number) => ({
  months,
  amount_minor,
  included: months === 1,
  max_files_per_guest: 20,
  max_photo_bytes: 1000,
  max_video_bytes: 2000,
});

describe("publicPricing", () => {
  beforeEach(() => {
    rpc.mockReset();
    captureException.mockReset();
  });

  it("întoarce opțiunile și limitele pachetului", async () => {
    rpc.mockResolvedValue({ data: [row(1, 19900), row(3, 24800)], error: null });
    expect(await publicPricing()).toEqual({
      options: [
        { months: 1, amountMinor: 19900 },
        { months: 3, amountMinor: 24800 },
      ],
      maxFilesPerGuest: 20,
      maxPhotoBytes: 1000,
      maxVideoBytes: 2000,
    });
    expect(captureException).not.toHaveBeenCalled();
  });

  it("întoarce null fără opțiuni active, fără eroare", async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    expect(await publicPricing()).toBeNull();
    expect(captureException).not.toHaveBeenCalled();
  });

  it("funcția lipsește din bază (migrare neaplicată): null și o raportare în Sentry", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST202", message: "function public.public_pricing not found" } });
    expect(await publicPricing()).toBeNull();
    expect(captureException).toHaveBeenCalledTimes(1);
  });

  it("baza nu răspunde (excepție): null și o raportare în Sentry", async () => {
    rpc.mockRejectedValue(new Error("fetch failed"));
    expect(await publicPricing()).toBeNull();
    expect(captureException).toHaveBeenCalledTimes(1);
  });
});
