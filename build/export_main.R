# Builds data_main.js for the pitch deck from the team repo's published branch (quarto): the 2026 forecast for each crash type,
# the school zones and surrounding crash history, and the comparisons by income, school type and road class.
# Usage, from pitch_deck/: Rscript build/export_main.R <quarto checkout> data_main.js
# A checkout without touching your working copy: git -C ../ppa_final archive quarto | tar -x -C /tmp/ppa_quarto
suppressPackageStartupMessages({library(sf); library(dplyr); library(tidyr); library(jsonlite)})
A <- commandArgs(TRUE); R <- A[1]; OUT <- A[2]
rd <- function(f) readRDS(file.path(R, "data/processed", f))
csv <- function(f) read.csv(file.path(R, "outputs/tables", f))

r <- read.csv(file.path(R, "outputs/ranking_2026_all_streets.csv"))
units <- rd("street_units.rds"); stopifnot(nrow(r) == 1826, setequal(units$unit_id, r$unit_id))
r <- r[match(units$unit_id, r$unit_id), ]            # same order as U in data.js
top10 <- ceiling(nrow(r) / 10)                         # the citywide top 10%: 183 streets

# observed school-hour crashes on the same streets in the test years 2023-25
ps <- rd("panel_street.rds") %>% filter(year %in% 2023:2025) %>% select(unit_id, s_pedsh, s_spdsh, s_ksish) %>%
  left_join(r %>% select(unit_id, income_group, school_type, street_class), by = "unit_id")
stopifnot(nrow(ps) == 3 * 1826)

share <- function(g) {
  a <- r %>% group_by(g = .data[[g]]) %>% summarise(n = n(), top = sum(rank <= top10), score = mean(predicted_score),
    ped = mean(expected_ped_crashes), spd = mean(expected_speeding_crashes), ksi = mean(expected_ksi_crashes), .groups = "drop")
  b <- ps %>% group_by(g = .data[[g]]) %>% summarise(oped = sum(s_pedsh), ospd = sum(s_spdsh), oksi = sum(s_ksish), .groups = "drop")
  left_join(a, b, by = "g") %>% mutate(streets = n / sum(n), top = top / top10, oped = oped / sum(oped), oksi = oksi / sum(oksi), ospd = ospd / sum(ospd))
}

# school zones: the city's 800 ft reach around each campus, with what happened there and what we expect
zone_data <- rd("zones.rds")
z <- zone_data$buf800 %>% select(campus_id)
pc <- rd("panel.rds")
obs <- pc %>% group_by(campus_id) %>% summarise(k25 = sum(z_ksi_sh[year == 2025]), k5 = sum(z_ksi_sh[year %in% 2021:2025]), .groups = "drop")
exp26 <- r %>% group_by(campus_id) %>% summarise(score = sum(predicted_score), ksi = sum(expected_ksi_crashes), .groups = "drop")
z <- z %>% left_join(obs, by = "campus_id") %>% left_join(exp26, by = "campus_id")
z <- st_simplify(z, dTolerance = 40)
ring <- function(g) lapply(st_cast(st_sfc(g), "POLYGON"), function(p) lapply(p, function(m) as.integer(as.vector(t(round(m[, 1:2] / 10))))))
zones <- list(id = z$campus_id, k25 = z$k25, k5 = z$k5, score = round(z$score, 3), ksi = round(z$ksi, 4), g = lapply(st_geometry(z), ring))

# Count the same three reported crash types in both areas during school hours, 2023–25.
# The inner buffer is 0–800 ft from the parcel. The outer ring excludes that buffer.
inner <- pc %>%
  filter(year %in% 2023:2025) %>%
  group_by(campus_id) %>%
  summarise(inner_count = sum(b_ped_sh + b_spd_sh + b_ksi_sh), .groups = "drop")
school_hour_crashes <- rd("crashes.rds") %>%
  filter(year %in% 2023:2025, weekday, school_month, !is.na(hour), between(hour, 7, 15),
         ped == 1 | speeding_related == 1 | ksi == 1)
ring_crashes <- st_join(school_hour_crashes, zone_data$ring["campus_id"],
                         join = st_within, left = FALSE)
nearby <- ring_crashes %>%
  st_drop_geometry() %>%
  count(campus_id, name = "outer_count")
zero_campuses <- zone_data$campus %>%
  semi_join(filter(inner, inner_count == 0), by = "campus_id") %>%
  left_join(nearby, by = "campus_id") %>%
  mutate(outer_count = coalesce(outer_count, 0L)) %>%
  arrange(campus_id)
stopifnot(nrow(zero_campuses) == sum(inner$inner_count == 0))
points <- st_coordinates(st_point_on_surface(st_geometry(zero_campuses)))

# Kensington High School is an example where the three categories all appear in the outer ring.
example_id <- 332L
example <- filter(zero_campuses, campus_id == example_id)
example_crashes <- filter(ring_crashes, campus_id == example_id)
example_xy <- st_coordinates(example_crashes)
stopifnot(nrow(example) == 1, nrow(example_crashes) == example$outer_count)
coverage <- list(name = zero_campuses$campus_name,
                 x = as.integer(round(points[, "X"] / 10)),
                 y = as.integer(round(points[, "Y"] / 10)),
                 outer_count = zero_campuses$outer_count,
                 example = list(name = example$campus_name,
                                inner = ring(st_geometry(filter(zone_data$buf800, campus_id == example_id))[[1]]),
                                outer = ring(st_geometry(filter(zone_data$ring, campus_id == example_id))[[1]]),
                                x = as.integer(round(example_xy[, "X"] / 10)),
                                y = as.integer(round(example_xy[, "Y"] / 10)),
                                ped = sum(example_crashes$ped == 1),
                                spd = sum(example_crashes$speeding_related == 1),
                                ksi = sum(example_crashes$ksi == 1)))

# the combined priority screen on the 2023-25 test years, built as in scripts/11_equity.R:
# who is flagged, the tracts where any enforcement would land, and who is missed
attrs <- rd("unit_attributes.rds")
sc <- rd("model_results.rds")$test %>% select(unit_id, year, outcome, actual, predicted) %>%
  pivot_wider(names_from = outcome, values_from = c(actual, predicted)) %>%
  left_join(attrs %>% select(unit_id, pct_nocar, pct_poverty, income_group), by = "unit_id") %>%
  mutate(priority = 5 * predicted_ksi + 3 * predicted_ped + predicted_spd) %>%
  group_by(year) %>% arrange(desc(priority), unit_id, .by_group = TRUE) %>%
  mutate(flag = row_number() <= round(n() * .05)) %>% ungroup()
ctx <- function(d) list(nocar = mean(d$pct_nocar, na.rm = TRUE), poverty = mean(d$pct_poverty, na.rm = TRUE), low = mean(d$income_group == "Low income"))
groups <- csv("equity_screen_by_group.csv")
fair <- list(all = ctx(sc), flagged = ctx(filter(sc, flag)), groups = groups)
stopifnot(abs(fair$flagged$low - groups$share_of_flags[groups$dimension == "income_group" & groups$group == "Low income"]) < 1e-9)

yr <- rd("panel_street.rds") %>% filter(year >= 2016) %>% group_by(year) %>%
  summarise(ped = sum(s_pedsh), spd = sum(s_spdsh), ksi = sum(s_ksish), .groups = "drop")

out <- list(
  u = list(ped = r$expected_ped_crashes, spd = r$expected_speeding_crashes, ksi = r$expected_ksi_crashes, score = r$predicted_score,
    type = r$school_type, inc = r$income_group, cls = r$street_class, nbhd = r$neighborhood, rank = r$rank),
  tot = list(ped = sum(r$expected_ped_crashes), spd = sum(r$expected_speeding_crashes), ksi = sum(r$expected_ksi_crashes), n = nrow(r), top10 = top10),
  top = r %>% arrange(rank) %>% head(10) %>% select(rank, unit_id, school, street, ped = expected_ped_crashes, spd = expected_speeding_crashes, ksi = expected_ksi_crashes, score = predicted_score, nbhd = neighborhood),
  inc = share("income_group"), type = share("school_type"), cls = share("street_class"),
  zones = zones, coverage = coverage, year = yr, fair = fair,
  models = csv("models_tried.csv")[, c("model", "outcome", "AUC")],
  acc = csv("accuracy_by_outcome.csv")[, c("outcome", "AUC")],
  sparsity = csv("outcome_sparsity.csv"))
txt <- toJSON(out, auto_unbox = TRUE, digits = 4, dataframe = "rows", na = "null")
writeLines(paste0("window.M=", txt, ";"), OUT)
cat("bytes", file.size(OUT), "\n")
