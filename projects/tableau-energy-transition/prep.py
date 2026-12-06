"""
Prepare Our World in Data energy data for Tableau.

    pip install -r requirements.txt
    python prep.py          # downloads (if needed) and writes data/tableau/*.csv + docs/findings.json

Outputs (connect Tableau to these; relate them on country + year):
    country_year.csv     one row per country and year (2000+): mix shares, intensity, per capita, continent
    electricity_mix.csv  long format: one row per country, year and source (best for stacked areas and treemaps)
    leaderboard.csv      change in low-carbon share since 2015, per country with at least 10 TWh
"""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

import pandas as pd
import pycountry_convert as pc

ROOT = Path(__file__).parent
RAW, OUT, DOCS = ROOT / "data/raw", ROOT / "data/tableau", ROOT / "docs"
for p in (RAW, OUT, DOCS):
    p.mkdir(parents=True, exist_ok=True)
SRC = "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv"
LATEST = 2024  # last year with near-complete coverage (2025 covers only ~90 countries)
BASE = 2015    # Paris Agreement year
SOURCES = {"coal": ("Coal", "Fossil"), "gas": ("Gas", "Fossil"), "oil": ("Oil", "Fossil"), "nuclear": ("Nuclear", "Low-carbon"),
           "hydro": ("Hydro", "Low-carbon"), "solar": ("Solar", "Low-carbon"), "wind": ("Wind", "Low-carbon"),
           "biofuel": ("Bioenergy", "Low-carbon"), "other_renewable_exc_biofuel": ("Other renewables", "Low-carbon")}
CONT = {"AF": "Africa", "AS": "Asia", "EU": "Europe", "NA": "North America", "SA": "South America", "OC": "Oceania"}
FOCUS = {"IND": "India", "ARE": "UAE", "CHN": "China", "USA": "United States", "DEU": "Germany", "SAU": "Saudi Arabia"}


def continent(iso3: str) -> str | None:
    try:
        return CONT[pc.country_alpha2_to_continent_code(pc.country_alpha3_to_country_alpha2(iso3))]
    except Exception:
        return {"OWID_KOS": "Europe", "TLS": "Asia", "ESH": "Africa"}.get(iso3)


def main() -> None:
    raw = RAW / "owid-energy-data.csv"
    if not raw.exists():
        urllib.request.urlretrieve(SRC, raw)
    d = pd.read_csv(raw)
    d = d[d.year.between(2000, 2025)]
    world = d[d.country == "World"]
    c = d[d.iso_code.notna() & ~d.iso_code.str.startswith("OWID", na=False) | d.iso_code.eq("OWID_KOS")].copy()
    c["continent"] = c.iso_code.map(continent)
    c = pd.concat([c, world.assign(continent="World", iso_code="WLD")])
    c["focus"] = c.iso_code.map(FOCUS).fillna("Other")
    c["latest_complete_year"] = (c.year <= LATEST).astype(int)

    keep = ["country", "iso_code", "continent", "focus", "year", "latest_complete_year", "population", "gdp", "electricity_generation",
            "electricity_demand", "per_capita_electricity", "carbon_intensity_elec", "low_carbon_share_elec", "renewables_share_elec",
            "fossil_share_elec", "coal_share_elec", "gas_share_elec", "oil_share_elec", "nuclear_share_elec", "hydro_share_elec",
            "solar_share_elec", "wind_share_elec", "greenhouse_gas_emissions", "net_elec_imports_share_demand"]
    cy = c[keep].rename(columns={"electricity_generation": "generation_twh", "electricity_demand": "demand_twh",
                                 "per_capita_electricity": "kwh_per_person", "carbon_intensity_elec": "gco2_per_kwh",
                                 "greenhouse_gas_emissions": "power_sector_mtco2e"})
    cy.to_csv(OUT / "country_year.csv", index=False)

    rows = []
    for key, (name, group) in SOURCES.items():
        col = f"{key}_electricity"
        part = c[["country", "iso_code", "continent", "focus", "year", col]].rename(columns={col: "twh"})
        part = part.assign(source=name, source_group=group)
        rows.append(part)
    mix = pd.concat(rows).dropna(subset=["twh"])
    tot = mix.groupby(["iso_code", "year"]).twh.transform("sum")
    mix["share_pct"] = (mix.twh / tot * 100).round(3)
    mix.to_csv(OUT / "electricity_mix.csv", index=False)

    a = cy[cy.year == BASE].set_index("iso_code")
    b = cy[cy.year == LATEST].set_index("iso_code")
    lb = pd.DataFrame({"country": b.country, "continent": b.continent, "focus": b.focus, "generation_twh": b.generation_twh,
                       f"low_carbon_{BASE}": a.low_carbon_share_elec, f"low_carbon_{LATEST}": b.low_carbon_share_elec,
                       f"solar_wind_{BASE}": a.solar_share_elec + a.wind_share_elec,
                       f"solar_wind_{LATEST}": b.solar_share_elec + b.wind_share_elec,
                       f"gco2_{BASE}": a.gco2_per_kwh, f"gco2_{LATEST}": b.gco2_per_kwh}).dropna()
    lb = lb[(lb.generation_twh >= 10) & (lb.index != "WLD")]
    lb["low_carbon_change_pts"] = (lb[f"low_carbon_{LATEST}"] - lb[f"low_carbon_{BASE}"]).round(2)
    lb["solar_wind_change_pts"] = (lb[f"solar_wind_{LATEST}"] - lb[f"solar_wind_{BASE}"]).round(2)
    lb["gco2_change_pct"] = ((lb[f"gco2_{LATEST}"] / lb[f"gco2_{BASE}"] - 1) * 100).round(1)
    lb["rank_low_carbon_gain"] = lb.low_carbon_change_pts.rank(ascending=False, method="min").astype(int)
    lb = lb.sort_values("rank_low_carbon_gain")
    lb.reset_index().to_csv(OUT / "leaderboard.csv", index=False)

    def val(iso, year, col):
        s = cy[(cy.iso_code == iso) & (cy.year == year)][col]
        return None if s.empty or pd.isna(s.iloc[0]) else round(float(s.iloc[0]), 2)

    findings = {
        "countries": int(cy[cy.iso_code != "WLD"].iso_code.nunique()), "years": f"2000-{int(cy.year.max())}", "latest_complete_year": LATEST,
        "world": {k: {y: val("WLD", y, k) for y in (2000, BASE, LATEST)} for k in
                  ["low_carbon_share_elec", "solar_share_elec", "wind_share_elec", "coal_share_elec", "gco2_per_kwh", "generation_twh"]},
        "uae": {k: {y: val("ARE", y, k) for y in (BASE, LATEST)} for k in
                ["low_carbon_share_elec", "nuclear_share_elec", "solar_share_elec", "gas_share_elec", "gco2_per_kwh"]},
        "india": {k: {y: val("IND", y, k) for y in (BASE, LATEST)} for k in
                  ["low_carbon_share_elec", "solar_share_elec", "wind_share_elec", "coal_share_elec", "gco2_per_kwh", "kwh_per_person"]},
        "top10_low_carbon_gain_since_2015": lb.head(10)[["country", "low_carbon_change_pts"]].set_index("country").low_carbon_change_pts.to_dict(),
        "uae_rank_low_carbon_gain": int(lb.loc["ARE", "rank_low_carbon_gain"]) if "ARE" in lb.index else None,
        "india_rank_low_carbon_gain": int(lb.loc["IND", "rank_low_carbon_gain"]) if "IND" in lb.index else None,
        "leaderboard_countries": int(len(lb)),
    }
    (DOCS / "findings.json").write_text(json.dumps(findings, indent=2))
    for f in ("country_year", "electricity_mix", "leaderboard"):
        print(f"{f:16} {len(pd.read_csv(OUT / f'{f}.csv')):>7,} rows")
    print(json.dumps(findings, indent=2))


if __name__ == "__main__":
    main()
