import { afterAll, describe, expect, it } from "vitest";
import { anonClient, closePool, sql } from "../support/clients.ts";

afterAll(closePool);

interface Catalog {
  months: number;
  surcharge_minor: string;
  active: boolean;
  price_minor: string;
  included: boolean;
}

async function catalog(): Promise<Catalog[]> {
  return sql<Catalog>(
    `select ro.months, ro.surcharge_minor, ro.active, p.price_minor, ro.id = p.retention_option_id as included
       from public.retention_options ro cross join public.packages p
      where p.code = 'complete' order by ro.months`,
  );
}

describe("public_pricing (prețurile de pe pagina principală)", () => {
  it("un vizitator vede prețul total al fiecărei opțiuni active, ca la activare", async () => {
    const { data, error } = await anonClient().rpc("public_pricing");
    expect(error).toBeNull();
    const expected = (await catalog())
      .filter((c) => c.active)
      .map((c) => ({ months: c.months, amount_minor: Number(c.price_minor) + Number(c.surcharge_minor), included: c.included }));
    expect((data ?? []).map(({ months, amount_minor, included }) => ({ months, amount_minor, included }))).toEqual(expected);
    expect(data?.[0]?.max_files_per_guest).toBeGreaterThan(0);
  });

  it("opțiunile dezactivate nu apar, iar o schimbare de preț apare imediat", async () => {
    const [first, ...rest] = (await catalog()).filter((c) => c.active && !c.included);
    if (!first) throw new Error("seed-ul trebuie să aibă o opțiune activă, neinclusă");
    const [pkg] = await sql<{ price_minor: string }>("select price_minor from public.packages where code = 'complete'");
    await sql("update public.retention_options set active = false where months = $1", [first.months]);
    await sql("update public.packages set price_minor = price_minor + 100 where code = 'complete'");
    try {
      const { data } = await anonClient().rpc("public_pricing");
      const months = (data ?? []).map((o) => o.months);
      expect(months).not.toContain(first.months);
      const other = rest[0];
      if (other) {
        const row = (data ?? []).find((o) => o.months === other.months);
        expect(row?.amount_minor).toBe(Number(pkg?.price_minor) + 100 + Number(other.surcharge_minor));
      }
    } finally {
      await sql("update public.retention_options set active = true where months = $1", [first.months]);
      await sql("update public.packages set price_minor = $1 where code = 'complete'", [pkg?.price_minor]);
    }
  });

  it("tabelele cu prețuri rămân închise pentru vizitatori", async () => {
    const anon = anonClient();
    const packages = await anon.from("packages").select("price_minor");
    const options = await anon.from("retention_options").select("months");
    expect(packages.data ?? []).toHaveLength(0);
    expect(options.data ?? []).toHaveLength(0);
  });
});
