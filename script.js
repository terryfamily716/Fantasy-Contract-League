var capTotal = 200000000;
var capUsed = 213000000;
var deal = null;
function fmt(n) {
  return "$" + n.toLocaleString("en-US");
}
function updateCap() {
  var base = parseFloat(document.getElementById("base").value) || 0;
  var bonus = parseFloat(document.getElementById("bonus").value) || 0;
  var years = parseInt(document.getElementById("years").value) || 1;
  var total = base + (bonus / years);
  document.getElementById("capUsed").textContent = fmt(capUsed + total);
  var remEl = document.getElementById("capRemaining");
  remEl.textContent = fmt(capTotal - capUsed - total);
  remEl.className = (capTotal - capUsed - total) < 0 ? "negative" : "remaining";
  updateBreakdown();
}
function updateBreakdown() {
  var base = parseFloat(document.getElementById("base").value) || 0;
  var bonus = parseFloat(document.getElementById("bonus").value) || 0;
  var years = parseInt(document.getElementById("years").value) || 1;
  var grid = document.getElementById("yearGrid");
  grid.innerHTML = "";
  var proratedBonus = bonus / years;
  for (var i = 1; i <= years; i++) {
    var amt = base + proratedBonus;
    var box = document.createElement("div");
    box.className = "year-box";
    box.innerHTML = "<div class=\"yr\">Year " + i + "</div><div class=\"amt\">" + fmt(amt) + "</div><div class=\"bonus-part\">incl. " + fmt(proratedBonus) + " prorated bonus</div>";
    grid.appendChild(box);
  }
}
// Only wire the negotiation screen when it is on the page (draft.html shares base/bonus/years but not yearGrid).
if (typeof document !== "undefined" && document.getElementById("yearGrid")) {
  ["base", "bonus", "years"].forEach(function(id) {
    document.getElementById(id).addEventListener("input", updateCap);
  });
  updateCap();
}
function makeDecision(decision) {
  var base = parseFloat(document.getElementById("base").value) || 0;
  var bonus = parseFloat(document.getElementById("bonus").value) || 0;
  var years = parseInt(document.getElementById("years").value) || 1;
  var guaranteed = parseFloat(document.getElementById("guaranteed").value) || 0;
  var noTrade = document.getElementById("noTrade").checked;
  var checked = document.querySelectorAll(".bonus-cb:checked");
  var bonusTexts = [];
  var bonusTotal = 0;
  checked.forEach(function(cb) { bonusTexts.push(cb.parentElement.textContent.trim()); bonusTotal += parseFloat(cb.getAttribute("data-amount")); });
  var yearHit = base + (bonus / years);
  var summary = years + " years at " + fmt(base) + "/yr with a " + fmt(bonus) + " signing bonus";
  if (bonusTexts.length) summary += " and " + bonusTexts.length + " performance bonus" + (bonusTexts.length > 1 ? "es" : "");
  summary += ". Cap hit per year: " + fmt(yearHit) + ".";
  if (!confirm("Are you sure? You're offering " + summary)) {
    return;
  }
  var agentBox = document.getElementById("agentBox");
  var resultBox = document.getElementById("resultBox");
  agentBox.style.display = "block";
  resultBox.style.display = "block";
  if (decision === "accept") {
    deal = { years: years, base: base, bonus: bonus, guaranteed: guaranteed, noTrade: noTrade, bonusTexts: bonusTexts, voidYears: 0, rolledYear: null, deferred: false };
    capUsed = 203000000 + yearHit;
    document.getElementById("capUsed").textContent = fmt(capUsed);
    var remEl = document.getElementById("capRemaining");
    remEl.textContent = fmt(capTotal - capUsed);
    remEl.className = (capTotal - capUsed) < 0 ? "negative" : "remaining";
    var dealSpan = document.querySelector(".current-deal span");
    dealSpan.textContent = years + " years, " + fmt(base) + "/yr";
    var dealExtra = " | " + (years - 1) + " year" + (years - 1 !== 1 ? "s" : "") + " left | " + (noTrade ? "No-trade clause | " : "") + fmt(guaranteed) + " guaranteed";
    document.querySelector(".current-deal").innerHTML = "Current deal: <span>" + dealSpan.textContent + "</span>" + dealExtra;
    document.getElementById("agentReasoning").textContent = "Agent Delacroix: Deal accepted. Jefferson values the guarantee and the competitive window. Cutthroat agents don't bluff twice.";
    document.getElementById("agentCounter").textContent = "Signed: " + years + " years, " + fmt(base) + "/yr base, " + fmt(bonus) + " bonus, " + fmt(guaranteed) + " guaranteed" + (noTrade ? ", no-trade clause" : "") + (bonusTexts.length ? ", bonuses: " + bonusTexts.join(", ") : "") + ".";
    document.getElementById("agentBonus").textContent = "";
    resultBox.className = "result success";
    resultBox.textContent = "SIGNED. Jefferson is on your roster. Cap updated.";
    document.getElementById("btnAccept").disabled = true;
    document.getElementById("btnCounter").disabled = true;
    document.getElementById("btnPass").disabled = true;
    document.getElementById("restructurePanel").style.display = "block";
    renderDealGrid();
  } else if (decision === "counter") {
    var counterYears = Math.min(years + 1, 5);
    var counterBase = base + 4000000;
    document.getElementById("agentReasoning").textContent = "Agent Delacroix: Close, but Jefferson wants one more year and a bump. He's eyeing a ring and won't leave money on the table for a rebuilding team.";
    document.getElementById("agentCounter").textContent = "Counter: " + counterYears + " years, " + fmt(counterBase) + "/yr, " + fmt(bonus) + " bonus" + (noTrade ? ", no-trade clause included" : "") + ".";
    document.getElementById("agentBonus").textContent = "Agent bonus demand: 100 receptions - $5,000,000. Delacroix wants it written in before he talks numbers.";
    resultBox.className = "result fail";
    resultBox.textContent = "Counter received. Revise your offer or pass.";
  } else {
    document.getElementById("agentReasoning").textContent = "Agent Delacroix: Jefferson declines. He'd rather bet on himself with a contender. Delacroix is already texting other GMs.";
    document.getElementById("agentCounter").textContent = "Player hits the open market. Other teams can now bid.";
    document.getElementById("agentBonus").textContent = "";
    resultBox.className = "result fail";
    resultBox.textContent = "Passed. Jefferson is available to other teams.";
    document.getElementById("btnAccept").disabled = true;
    document.getElementById("btnCounter").disabled = true;
    document.getElementById("btnPass").disabled = true;
  }
}
function renderDealGrid() {
  if (!deal) return;
  var grid = document.getElementById("dealGrid");
  grid.innerHTML = "";
  var prorated = deal.deferred ? 0 : (deal.bonus / deal.years);
  var rolled = deal.rolledYear;
  for (var i = 1; i <= deal.years; i++) {
    var amt = deal.base + prorated;
    if (rolled === i) amt += deal.bonus;
    var box = document.createElement("div");
    box.className = "year-box";
    var label = "Year " + i;
    if (rolled === i) label += " (bonus rolled)";
    box.innerHTML = "<div class=\"yr\">" + label + "</div><div class=\"amt\">" + fmt(amt) + "</div>";
    grid.appendChild(box);
  }
  for (var v = 0; v < deal.voidYears; v++) {
    var vbox = document.createElement("div");
    vbox.className = "year-box";
    vbox.innerHTML = "<div class=\"yr\">Void " + (v + 1) + "</div><div class=\"amt\">$0</div><div class=\"bonus-part\">dead cap</div>";
    grid.appendChild(vbox);
  }
}
function restructure(action) {
  if (!deal) return;
  if (action === "void") {
    deal.voidYears++;
    renderDealGrid();
    document.getElementById("restructureNote").textContent = "Added void year " + deal.voidYears + ". Cap hit unchanged, term extended. Dead cap: $0 this year.";
  } else if (action === "roll") {
    if (deal.rolledYear) { document.getElementById("restructureNote").textContent = "Bonus already rolled into year " + deal.rolledYear + "."; return; }
    deal.rolledYear = 1;
    deal.deferred = false;
    var newHit = deal.base + deal.bonus;
    capUsed = 203000000 + newHit;
    document.getElementById("capUsed").textContent = fmt(capUsed);
    var remEl = document.getElementById("capRemaining");
    remEl.textContent = fmt(capTotal - capUsed);
    remEl.className = (capTotal - capUsed) < 0 ? "negative" : "remaining";
    renderDealGrid();
    document.getElementById("restructureNote").textContent = "Rolled " + fmt(deal.bonus) + " bonus into year 1. This year's hit is now " + fmt(newHit) + ". Future years drop to " + fmt(deal.base) + "/yr.";
  } else if (action === "shorten") {
    if (deal.years <= 1) { document.getElementById("restructureNote").textContent = "Can't shorten below 1 year."; return; }
    deal.years--;
    if (!deal.deferred) {
      var hit = deal.base + (deal.bonus / deal.years);
      capUsed = 203000000 + hit;
      document.getElementById("capUsed").textContent = fmt(capUsed);
      var remEl2 = document.getElementById("capRemaining");
      remEl2.textContent = fmt(capTotal - capUsed);
      remEl2.className = (capTotal - capUsed) < 0 ? "negative" : "remaining";
    }
    renderDealGrid();
    document.getElementById("restructureNote").textContent = "Shortened to " + deal.years + " years. Prorated bonus now " + fmt(deal.bonus / deal.years) + "/yr.";
  } else if (action === "push") {
    var amt = 5000000;
    deal.base = deal.base - amt;
    renderDealGrid();
    document.getElementById("restructureNote").textContent = "Pushed " + fmt(amt) + " from year 1 into year " + deal.years + ". Year 1 hit now " + fmt(deal.base + (deal.deferred ? 0 : deal.bonus / deal.years)) + ".";
  } else if (action === "defer") {
    deal.deferred = !deal.deferred;
    if (deal.deferred) {
      capUsed = 203000000 + deal.base;
      document.getElementById("restructureNote").textContent = "Bonus deferred. This year's hit is just base salary: " + fmt(deal.base) + ". " + fmt(deal.bonus) + " spreads across remaining years.";
    } else {
      capUsed = 203000000 + deal.base + (deal.bonus / deal.years);
      document.getElementById("restructureNote").textContent = "Deferral removed. Bonus prorated again: " + fmt(deal.bonus / deal.years) + "/yr.";
    }
    document.getElementById("capUsed").textContent = fmt(capUsed);
    var remEl3 = document.getElementById("capRemaining");
    remEl3.textContent = fmt(capTotal - capUsed);
    remEl3.className = (capTotal - capUsed) < 0 ? "negative" : "remaining";
    renderDealGrid();
  } else if (action === "hybrid") {
    deal.voidYears++;
    if (!deal.rolledYear) { deal.rolledYear = deal.years; }
    var hHit = deal.base + deal.bonus;
    capUsed = 203000000 + hHit;
    document.getElementById("capUsed").textContent = fmt(capUsed);
    var remEl4 = document.getElementById("capRemaining");
    remEl4.textContent = fmt(capTotal - capUsed);
    remEl4.className = (capTotal - capUsed) < 0 ? "negative" : "remaining";
    renderDealGrid();
    document.getElementById("restructureNote").textContent = "Hybrid: void year added + bonus rolled into final year. This year's hit: " + fmt(hHit) + ".";
  }
}

// ---------------------------------------------------------------------------
// Team rating dynamics (contender / bubble / rebuild)
// Used by draft.html (startup draft). Ratings are assigned when the startup
// draft completes, from each team's total drafted salary vs the league average,
// then evolve week to week with the simulated season record.
// ---------------------------------------------------------------------------
var TEAM_RATINGS_KEY = "fcl-team-ratings";
var SEASON_WEEKS = 14;
var RATING_CONTENDER_RATIO = 1.05; // >= 105% of league average drafted salary
var RATING_BUBBLE_RATIO = 0.90;    // >= 90% of league average; below = rebuild

// Simulated startup draft results: players each team selected and the salary
// (in $M) each was signed for. The startup draft board does not record picks
// yet, so these stand in for the completed draft.
var startupDraftResults = {
  "Your Team":            [{n:"Justin Jefferson",p:"WR",s:28},{n:"Jahmyr Gibbs",p:"RB",s:16},{n:"Trey McBride",p:"TE",s:12},{n:"Brock Purdy",p:"QB",s:10}],
  "Kansas City Chiefs":   [{n:"Patrick Mahomes",p:"QB",s:45},{n:"Travis Kelce",p:"TE",s:12},{n:"Isiah Pacheco",p:"RB",s:6},{n:"George Karlaftis",p:"DE",s:4}],
  "Buffalo Bills":        [{n:"Josh Allen",p:"QB",s:43},{n:"James Cook",p:"RB",s:9},{n:"Dalton Kincaid",p:"TE",s:5},{n:"Greg Rousseau",p:"DE",s:4}],
  "Baltimore Ravens":     [{n:"Lamar Jackson",p:"QB",s:52},{n:"Derrick Henry",p:"RB",s:10},{n:"Zay Flowers",p:"WR",s:5},{n:"Roquan Smith",p:"LB",s:4}],
  "San Francisco 49ers":  [{n:"Christian McCaffrey",p:"RB",s:19},{n:"George Kittle",p:"TE",s:15},{n:"Jauan Jennings",p:"WR",s:6},{n:"Fred Warner",p:"LB",s:5}],
  "Dallas Cowboys":       [{n:"CeeDee Lamb",p:"WR",s:34},{n:"Dak Prescott",p:"QB",s:15},{n:"Jake Ferguson",p:"TE",s:4},{n:"DaRon Bland",p:"CB",s:3}],
  "Green Bay Packers":    [{n:"Jordan Love",p:"QB",s:22},{n:"Josh Jacobs",p:"RB",s:12},{n:"Jayden Reed",p:"WR",s:5},{n:"Tucker Kraft",p:"TE",s:3}],
  "Philadelphia Eagles":  [{n:"Jalen Hurts",p:"QB",s:32},{n:"DeVonta Smith",p:"WR",s:8},{n:"Saquon Barkley",p:"RB",s:6},{n:"Dallas Goedert",p:"TE",s:4}],
  "Miami Dolphins":       [{n:"Tyreek Hill",p:"WR",s:30},{n:"De'Von Achane",p:"RB",s:7},{n:"Tua Tagovailoa",p:"QB",s:6},{n:"Jaylen Waddle",p:"WR",s:5}],
  "Denver Broncos":       [{n:"Bo Nix",p:"QB",s:6},{n:"Courtland Sutton",p:"WR",s:14},{n:"J.K. Dobbins",p:"RB",s:6},{n:"Patrick Surtain II",p:"CB",s:6}],
  "Seattle Seahawks":     [{n:"Sam Darnold",p:"QB",s:8},{n:"Jaxon Smith-Njigba",p:"WR",s:7},{n:"Kenneth Walker III",p:"RB",s:6},{n:"Devon Witherspoon",p:"CB",s:5}],
  "Las Vegas Raiders":    [{n:"Brock Bowers",p:"TE",s:5},{n:"Geno Smith",p:"QB",s:6},{n:"Jakobi Meyers",p:"WR",s:8},{n:"Maxx Crosby",p:"DE",s:6}]
};

function teamDraftedSalary(team) {
  var list = startupDraftResults[team] || [];
  return list.reduce(function(sum, pl) { return sum + pl.s; }, 0);
}

// Requirement 1: rating at draft completion from total drafted salary vs league average.
function computeDraftRatings(teams) {
  var totals = {}, sum = 0;
  teams.forEach(function(t) { totals[t] = teamDraftedSalary(t); sum += totals[t]; });
  var avg = teams.length ? sum / teams.length : 0;
  var ratings = {};
  teams.forEach(function(t) {
    var ratio = avg > 0 ? totals[t] / avg : 1;
    ratings[t] = ratio >= RATING_CONTENDER_RATIO ? "contender" : (ratio >= RATING_BUBBLE_RATIO ? "bubble" : "rebuild");
  });
  return { ratings: ratings, totals: totals, average: avg };
}

// Requirement 2: one step per week based on the record so far.
// Losing record (below .500): contender -> bubble -> rebuild.
// Winning record (above .500): rebuild -> bubble -> contender.
// Exactly .500: move one step toward bubble (contender -> bubble, rebuild -> bubble).
function evolveRating(rating, wins, losses) {
  if (wins + losses === 0) return rating;
  if (wins === losses) {
    if (rating === "contender") return "bubble";
    if (rating === "rebuild") return "bubble";
    return "bubble";
  }
  if (wins < losses) {
    if (rating === "contender") return "bubble";
    if (rating === "bubble") return "rebuild";
    return "rebuild";
  }
  if (rating === "rebuild") return "bubble";
  if (rating === "bubble") return "contender";
  return "contender";
}

// Round-robin schedule (circle method) for an even number of teams.
function seasonMatchups(teams, week) {
  var n = teams.length;
  var rot = teams.slice();
  var shift = (week - 1) % (n - 1);
  var tail = rot.slice(1);
  for (var i = 0; i < shift; i++) tail.unshift(tail.pop());
  rot = [rot[0]].concat(tail);
  var games = [];
  for (var g = 0; g < n / 2; g++) games.push([rot[g], rot[n - 1 - g]]);
  return games;
}

function createSeason(teams) {
  var draft = computeDraftRatings(teams);
  var records = {};
  teams.forEach(function(t) { records[t] = { wins: 0, losses: 0 }; });
  return {
    draftComplete: true,
    week: 0,
    ratings: draft.ratings,
    draftRatings: JSON.parse(JSON.stringify(draft.ratings)),
    totals: draft.totals,
    average: draft.average,
    records: records,
    log: []
  };
}

// Win chance from roster strength (drafted salary), between 15% and 85%.
function winProbability(aSalary, bSalary) {
  var p = 0.5 + (aSalary - bSalary) / 200;
  return Math.max(0.15, Math.min(0.85, p));
}

function simulateSeasonWeek(season, teams, rng) {
  rng = rng || Math.random;
  if (season.week >= SEASON_WEEKS) return season;
  var week = season.week + 1;
  var results = [];
  seasonMatchups(teams, week).forEach(function(pair) {
    var a = pair[0], b = pair[1];
    var aWins = rng() < winProbability(season.totals[a], season.totals[b]);
    var w = aWins ? a : b, l = aWins ? b : a;
    season.records[w].wins++;
    season.records[l].losses++;
    results.push(w + " beat " + l);
  });
  var changes = [];
  teams.forEach(function(t) {
    var before = season.ratings[t];
    var after = evolveRating(before, season.records[t].wins, season.records[t].losses);
    if (after !== before) changes.push(t + ": " + before + " -> " + after);
    season.ratings[t] = after;
  });
  season.week = week;
  season.log.unshift({ week: week, results: results, changes: changes });
  return season;
}

function saveSeason(season) {
  try { localStorage.setItem(TEAM_RATINGS_KEY, JSON.stringify(season)); } catch (e) {}
}
function loadSeason(teams) {
  try {
    var raw = localStorage.getItem(TEAM_RATINGS_KEY);
    if (!raw) return null;
    var s = JSON.parse(raw);
    if (!s || !s.ratings || !teams.every(function(t) { return s.ratings[t] && s.records[t]; })) return null;
    return s;
  } catch (e) { return null; }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { startupDraftResults: startupDraftResults, computeDraftRatings: computeDraftRatings, evolveRating: evolveRating, seasonMatchups: seasonMatchups, createSeason: createSeason, simulateSeasonWeek: simulateSeasonWeek, SEASON_WEEKS: SEASON_WEEKS };
}
