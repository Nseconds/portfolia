"""PNG previews of the Tableau story points, rendered from data/tableau (a blueprint for the Tableau build)."""
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).parent
T, OUT = ROOT / "data/tableau", ROOT / "docs/preview"
OUT.mkdir(parents=True, exist_ok=True)
COL = {"Coal": "#4A4A4A", "Gas": "#9C7B5B", "Oil": "#C9A27E", "Nuclear": "#7A5CFA", "Hydro": "#2E5EAA", "Solar": "#F2B705",
       "Wind": "#3BB4C1", "Bioenergy": "#5E9E4B", "Other renewables": "#9ACD7A"}
ORDER = list(COL)
plt.rcParams.update({"font.family": "DejaVu Sans", "axes.spines.top": False, "axes.spines.right": False, "axes.titleweight": "bold",
                     "axes.titlesize": 12, "axes.labelsize": 10})
cy = pd.read_csv(T / "country_year.csv")
mix = pd.read_csv(T / "electricity_mix.csv")
lb = pd.read_csv(T / "leaderboard.csv")


def frame(title, sub):
    fig = plt.figure(figsize=(16, 9), facecolor="#FBFAF7")
    fig.text(0.04, 0.94, title, fontsize=21, weight="bold", color="#1F2933")
    fig.text(0.04, 0.905, sub, fontsize=11.5, color="#52606D")
    fig.text(0.96, 0.02, "Data: Our World in Data (Ember, Energy Institute) · Preview rendered in Python; build in Tableau with docs/BUILD_GUIDE.md",
             ha="right", fontsize=8, color="#7B8794")
    return fig


def stacked(ax, iso, years=(2000, 2025)):
    m = mix[(mix.iso_code == iso) & mix.year.between(*years)].pivot_table(index="year", columns="source", values="share_pct").fillna(0)
    m = m[[s for s in ORDER if s in m]]
    ax.stackplot(m.index, m.T.values, colors=[COL[s] for s in m.columns], labels=m.columns, alpha=0.95)
    ax.set_ylim(0, 100); ax.set_xlim(m.index.min(), m.index.max()); ax.set_ylabel("% of electricity")
    ax.xaxis.set_major_locator(plt.MaxNLocator(integer=True))
    return m


# 1 World
fig = frame("The world is switching to clean power: slowly", "Share of global electricity by source, 2000-2025")
ax = fig.add_axes([0.05, 0.1, 0.6, 0.72]); stacked(ax, "WLD")
ax.legend(loc="upper left", bbox_to_anchor=(1.01, 1), frameon=False)
w = cy[cy.iso_code == "WLD"].set_index("year")
ax2 = fig.add_axes([0.79, 0.1, 0.18, 0.5]); ax2.axis("off")
for i, (lab, v) in enumerate([("Low-carbon share 2015", w.loc[2015, "low_carbon_share_elec"]), ("Low-carbon share 2024", w.loc[2024, "low_carbon_share_elec"]),
                              ("Solar + wind 2015", w.loc[2015, "solar_share_elec"] + w.loc[2015, "wind_share_elec"]),
                              ("Solar + wind 2024", w.loc[2024, "solar_share_elec"] + w.loc[2024, "wind_share_elec"])]):
    ax2.text(0, 1 - i * 0.25, f"{v:.1f}%", fontsize=24, weight="bold", color="#2E5EAA" if i % 2 else "#9AA5B1", transform=ax2.transAxes)
    ax2.text(0, 0.93 - i * 0.25, lab, fontsize=10, color="#52606D", transform=ax2.transAxes)
fig.savefig(OUT / "1_world.png", dpi=110); plt.close(fig)

# 2 Leaderboard
fig = frame("Who moved fastest since the Paris Agreement?", "Change in low-carbon share of electricity, 2015 to 2024 (percentage points), countries with 10+ TWh")
ax = fig.add_axes([0.2, 0.08, 0.75, 0.76])
t = lb.head(15).iloc[::-1]
colors = ["#D64550" if c == "United Arab Emirates" else "#F2A541" if c == "India" else "#2E5EAA" for c in t.country]
ax.barh(t.country, t.low_carbon_change_pts, color=colors)
for y, (v, a, b) in enumerate(zip(t.low_carbon_change_pts, t.low_carbon_2015, t.low_carbon_2024)):
    ax.text(v + 0.4, y, f"+{v:.1f} pts  ({a:.0f}% → {b:.0f}%)", va="center", fontsize=9)
ax.set_xlabel("Percentage-point gain"); ax.set_xlim(0, t.low_carbon_change_pts.max() * 1.35)
fig.savefig(OUT / "2_leaderboard.png", dpi=110); plt.close(fig)

# 3 UAE
u = cy[cy.iso_code == "ARE"].set_index("year")
fig = frame("UAE: from 100% gas to one-third clean in nine years",
            f"Barakah nuclear plant (units online 2020-2024) and big solar parks. Carbon intensity {u.loc[2015, 'gco2_per_kwh']:.0f} → {u.loc[2024, 'gco2_per_kwh']:.0f} gCO₂/kWh")
ax = fig.add_axes([0.05, 0.1, 0.62, 0.72]); stacked(ax, "ARE", (2005, 2024))
ax.legend(loc="upper left", bbox_to_anchor=(1.01, 1), frameon=False)
ax.annotate("First Barakah nuclear\nunit on the grid (2020)", xy=(2021, 92), xytext=(2013, 85), fontsize=10, color="white", weight="bold",
            arrowprops=dict(arrowstyle="->", color="white"))
fig.savefig(OUT / "3_uae.png", dpi=110); plt.close(fig)

# 4 India
i_ = cy[cy.iso_code == "IND"].set_index("year")
fig = frame("India: the solar boom is real, but coal still rules",
            f"Solar went from {i_.loc[2015, 'solar_share_elec']:.1f}% to {i_.loc[2024, 'solar_share_elec']:.1f}% of power, while demand per person grew {(i_.loc[2024, 'kwh_per_person'] / i_.loc[2015, 'kwh_per_person'] - 1) * 100:.0f}%")
ax = fig.add_axes([0.05, 0.1, 0.5, 0.72]); stacked(ax, "IND")
ax.legend(loc="lower left", fontsize=8, ncol=3, frameon=True)
ax = fig.add_axes([0.64, 0.1, 0.32, 0.72])
s = mix[(mix.iso_code == "IND") & mix.source.isin(["Coal", "Solar", "Wind"]) & mix.year.between(2010, 2025)].pivot_table(index="year", columns="source", values="twh")
for c_ in s:
    ax.plot(s.index, s[c_], color=COL[c_], lw=2.5, label=c_)
ax.set_yscale("log"); ax.set_ylabel("TWh (log scale)"); ax.legend(frameon=False); ax.set_title("Generation by source (log scale)", loc="left")
fig.savefig(OUT / "4_india.png", dpi=110); plt.close(fig)
print("previews ->", OUT)
