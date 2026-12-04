"""
CareerIQ - end-to-end baseline pipeline (runs in ~1 min on a laptop).
Steps: clean -> EDA charts -> skill extraction (baseline) + evaluation -> market trends
       -> salary models -> job clustering -> skill gap -> recommendation (baseline vs market-aware)
Run:  python run_pipeline.py
"""
import re, numpy as np, pandas as pd, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, silhouette_score
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

OUT = Path("outputs"); OUT.mkdir(exist_ok=True)
def hdr(t): print("\n" + "=" * 70 + f"\n{t}\n" + "=" * 70)

# ------------------------------------------------------------------ 1. LOAD + CLEAN
hdr("1. DATA CLEANING")
df = pd.read_csv("data/jobs_dataset.csv", parse_dates=["date_posted"])
print("raw rows:", len(df), "| missing salary:", int(df.salary_min.isna().sum()))
df = df.drop_duplicates(subset=["title", "company", "location", "description"]).reset_index(drop=True)
df["salary_mid_lpa"] = (df.salary_min + df.salary_max) / 2 / 1e5
df["exp_mid"] = (df.exp_min + df.exp_max) / 2
df["quarter"] = df.date_posted.dt.to_period("Q").astype(str)
print("after de-duplication:", len(df))
df["skill_list"] = df.skills.str.split("|")

# ------------------------------------------------------------------ 2. EDA
hdr("2. EDA  (charts saved in outputs/)")
all_sk = df.skill_list.explode()
top = (all_sk.value_counts() / len(df) * 100).head(15)
print("Top skills (% of jobs):\n", top.round(1).to_string())
fig, ax = plt.subplots(2, 2, figsize=(14, 9))
top[::-1].plot.barh(ax=ax[0, 0], color="#4C78A8"); ax[0, 0].set_title("Top 15 skills (% of postings)")
df.role.value_counts()[::-1].plot.barh(ax=ax[0, 1], color="#59A14F"); ax[0, 1].set_title("Postings by role")
df.location.value_counts()[::-1].plot.barh(ax=ax[1, 0], color="#F28E2B"); ax[1, 0].set_title("Postings by city")
if df.salary_mid_lpa.notna().sum() > 100:
    df.boxplot(column="salary_mid_lpa", by="role", ax=ax[1, 1], vert=False, grid=False)
    ax[1, 1].set_title("Salary (LPA) by role"); ax[1, 1].set_xlabel(""); plt.suptitle("")
else:
    ax[1, 1].axis("off"); ax[1, 1].set_title("Salary not available in this dataset")
plt.tight_layout(); plt.savefig(OUT / "01_eda_overview.png", dpi=110); plt.close()

# ------------------------------------------------------------------ 3. SKILL EXTRACTION BASELINE
hdr("3. SKILL EXTRACTION  (keyword baseline vs ground truth)")
sm = pd.read_csv("data/skills_master.csv").fillna("")
alias2skill = {}
for _, r in sm.iterrows():
    alias2skill[r.skill.lower()] = r.skill
    for a in filter(None, r.aliases.split("|")): alias2skill[a.lower()] = r.skill
pattern = re.compile(r"(?<![A-Za-z0-9+#.])(" + "|".join(re.escape(a) for a in sorted(alias2skill, key=len, reverse=True)) + r")(?![A-Za-z0-9+#])", re.I)
def extract_skills(text):
    return sorted({alias2skill[m.group(1).lower()] for m in pattern.finditer(text)})
sample = df.sample(min(3000, len(df)), random_state=1)
tp = fp = fn = 0
for text, truth in zip(sample.description, sample.skill_list):
    pred, truth = set(extract_skills(text)), set(truth)
    tp += len(pred & truth); fp += len(pred - truth); fn += len(truth - pred)
P, R = tp / (tp + fp), tp / (tp + fn); F1 = 2 * P * R / (P + R)
print(f"Keyword baseline -> Precision {P:.3f} | Recall {R:.3f} | F1 {F1:.3f}")
print("(Recall < 1 because some postings use unusual wording -> motivates spaCy/transformer extractor)")

# ------------------------------------------------------------------ 4. MARKET TRENDS
hdr("4. MARKET TREND ANALYSIS")
Xs = pd.DataFrame({s: df.skill_list.apply(lambda l, s=s: s in l) for s in sm.skill})
Xs["quarter"] = df.quarter
trend = Xs.groupby("quarter").mean() * 100
growth = (trend.iloc[-3:].mean() - trend.iloc[:3].mean()).sort_values()
print("Fastest RISING skills (pp change, first 3 vs last 3 quarters):\n", growth.tail(6).round(1).to_string())
print("Fastest FALLING skills:\n", growth.head(4).round(1).to_string())
trend[list(growth.tail(5).index) + list(growth.head(2).index)].plot(figsize=(10, 5), marker="o")
plt.title("Skill demand over time (% of postings)"); plt.ylabel("%"); plt.tight_layout()
plt.savefig(OUT / "02_skill_trends.png", dpi=110); plt.close()

# ------------------------------------------------------------------ 5. SALARY PREDICTION
hdr("5. SALARY PREDICTION  (model comparison)")
sal = df.dropna(subset=["salary_mid_lpa"]).copy()
if len(sal) < 300:
    print(f"Only {len(sal)} rows with salary -> salary model SKIPPED (this dataset has no/little salary data).")
    sal = None
if sal is not None:
    top_sk = list(top.index[:0]) or list(sm.skill)
    Xsk = pd.DataFrame({f"sk_{s}": sal.skill_list.apply(lambda l, s=s: int(s in l)) for s in top_sk}, index=sal.index)
    Xc = pd.get_dummies(sal[["role", "location", "company_type", "work_mode"]], dtype=int)
    X = pd.concat([sal[["exp_mid"]], Xc, Xsk], axis=1); X["n_skills"] = sal.skill_list.str.len(); y = sal.salary_mid_lpa
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42)
    models = {"Linear Regression": LinearRegression(),
              "Random Forest": RandomForestRegressor(200, min_samples_leaf=3, n_jobs=-1, random_state=42),
              "Gradient Boosting": HistGradientBoostingRegressor(max_iter=300, learning_rate=0.06, random_state=42)}
    rows = []
    for n, m in models.items():
        m.fit(Xtr, ytr); p = m.predict(Xte)
        rows.append((n, mean_absolute_error(yte, p), mean_squared_error(yte, p) ** .5, r2_score(yte, p)))
    res = pd.DataFrame(rows, columns=["model", "MAE (LPA)", "RMSE (LPA)", "R2"]).round(3)
    print(res.to_string(index=False)); res.to_csv(OUT / "salary_model_results.csv", index=False)

# ------------------------------------------------------------------ 6. CLUSTERING
hdr("6. JOB CLUSTERING (K-Means on skill vectors)")
M = np.array([[int(s in l) for s in sm.skill] for l in df.skill_list])
best = max(((k, silhouette_score(M, KMeans(k, n_init=5, random_state=0).fit_predict(M), sample_size=min(3000, len(df) - 1), random_state=0)) for k in range(4, 11)), key=lambda t: t[1])
print(f"best k by silhouette = {best[0]} (score {best[1]:.3f})")
df["cluster"] = KMeans(best[0], n_init=10, random_state=0).fit_predict(M)
for c in range(best[0]):
    idx = (df.cluster == c).values
    top3 = pd.Series(M[idx].mean(0), index=sm.skill).sort_values(ascending=False).head(5).index.tolist()
    print(f"  cluster {c} ({idx.sum():4d} jobs) dominant role: {df.role[idx].mode()[0]:<28} skills: {', '.join(top3)}")

# ------------------------------------------------------------------ 7. SKILL GAP + RECOMMENDATION
hdr("7. SKILL GAP + RECOMMENDATION (baseline vs market-aware)")
res_df = pd.read_csv("data/sample_resumes.csv")
cut = df.date_posted.max() - pd.Timedelta(days=180); recent = df[df.date_posted > cut]; prior = df[(df.date_posted <= cut) & (df.date_posted > cut - pd.Timedelta(days=180))]
def demand(frame, role):
    f = frame[frame.role == role]; return pd.Series({s: f.skill_list.apply(lambda l: s in l).mean() for s in sm.skill})
def skill_gap(user_skills, role):
    d, d0 = demand(recent, role), demand(prior, role); g = d - d0
    t = pd.DataFrame({"market_demand": d, "growth": g}); t = t[t.market_demand >= 0.20]
    t["priority"] = (t.market_demand * (1 + np.clip(g * 4, -0.5, 1.5))).round(3)
    t["have"] = t.index.isin(user_skills); return t.sort_values("priority", ascending=False)
r0 = res_df.iloc[0]; us = extract_skills(r0.resume_text)
print(f"Resume {r0.resume_id} -> target '{r0.target_role}', extracted skills: {us}")
gap = skill_gap(us, r0.target_role)
print("MISSING (highest priority first):\n", gap[~gap.have].head(6)[["market_demand", "growth", "priority"]].round(2).to_string())
print("ALREADY STRONG:", ", ".join(gap[gap.have].index[:8]))

pool = recent.reset_index(drop=True)
tf = TfidfVectorizer(tokenizer=lambda s: s.split("|"), lowercase=False, token_pattern=None)
J = tf.fit_transform(pool.skills)
role_dem = {r: demand(recent, r) for r in pool.role.unique()}
def mkt_score(user_set, row):
    d = role_dem[row.role]; js = row.skill_list
    w = sum(d[s] for s in js); return sum(d[s] for s in js if s in user_set) / w if w else 0
def recommend(resume, k=5, w_market=0.0):
    us_ = extract_skills(resume.resume_text); u = tf.transform(["|".join(us_)])
    sim = cosine_similarity(u, J).ravel()
    exp_fit = np.where(pool.exp_min.values <= resume.years_exp + 1, 1.0, 0.4)
    mk = np.array([mkt_score(set(us_), r) for r in pool.itertuples()])
    score = (1 - w_market) * sim + w_market * (0.6 * mk + 0.4 * exp_fit)
    return pool.assign(score=score).nlargest(k, "score")
def p_at_k(w, k=5):
    return np.mean([(recommend(r, k, w).role_family == r.target_family).mean() for r in res_df.itertuples()])
def p_exp(w, k=5):  # stricter: right family AND experience requirement fits the candidate
    return np.mean([((recommend(r, k, w).role_family == r.target_family) & (recommend(r, k, w).exp_min <= r.years_exp + 1)).mean() for r in res_df.itertuples()])
print(f"\n{'model':<34}{'P@5 (role family)':>20}{'P@5 (family + exp fit)':>26}")
for name, w in [("A: skill similarity only", 0.0), ("B: similarity + market + exp (0.4)", 0.4)]:
    print(f"{name:<34}{p_at_k(w):>20.3f}{p_exp(w):>26.3f}")
best_jobs = recommend(r0, 3, 0.4)
print("\nTop-3 jobs for", r0.resume_id, "(explainable):")
for r in best_jobs.itertuples():
    miss = [s for s in r.skill_list if s not in us]
    print(f"  {r.title} @ {r.company} ({r.location}) score={r.score:.2f} | matched {len(r.skill_list)-len(miss)}/{len(r.skill_list)} | missing: {', '.join(miss) or '-'}")
print("\nDone. Charts + tables are in outputs/")
