# School Streets: what to say

Oscar Luo, Chenyan Zhao, Xuanyu Zhou and Terry Xu. The pitch is slides 1 to 18, 755 words, about 5:01 at an easy pace, in four parts, one speaker each. Write a name next to each part. Each part ends where the next speaker's first sentence picks up the story, so no extra handover line is needed. Slides 19 to 27 are backup for questions, and each one is listed under the part whose speaker should answer it.

Arrow keys or space turn the page, N shows these notes on screen, F goes full screen, and hovering a dot at the bottom names its slide.

| Part | Slides | What it covers | Words | Time | Starts at |
|---|---|---|---:|---:|---:|
| 1 | 1–5 | The problem and next year's forecast | 208 | 1:23 | 0:00 |
| 2 | 6–10 | Data cleaning, street context and model training | 196 | 1:18 | 1:23 |
| 3 | 11–14 | What the forecast finds | 158 | 1:03 | 2:41 |
| 4 | 15–18 | How the city uses it, and who wins and who pays | 193 | 1:17 | 3:44 |

## Part 1 · The problem and next year's forecast

Slides 1–5 · about 1:23 · starts at 0:00 · Speaker: ______

**1 · School streets**
Good afternoon. We are Oscar, Chenyan, Xuanyu and Terry. We built a model that forecasts next year's school-hour crashes on every street in front of a Philadelphia school, so the city can protect students before the crash.

**2 · Background**
Traffic crashes are a leading cause of death for American children: in 2024, 1,032 children 14 and under were killed, about three a day. In Philadelphia, if nothing changes, our model expects 33 speeding, 163 pedestrian and 49 fatal or serious-injury crashes on school streets in school hours next year. Our goal is to predict where.

**3 · Speeding**
Next year by crash type, smallest impact first. Speeding: about 33 school-hour crashes. Hunting Park, Overbrook and Olney carry the most, and the highest street is North Broad Street at Multi-Cultural Academy.

**4 · Pedestrian**
Pedestrian crashes are far more common: about 163 next year. Logan Square, Cobbs Creek and Olney carry the most, and the highest single street is Market Street at Freire Charter School, about one and a half a year.

**5 · KSI**
And the worst outcome: about 49 crashes that kill or seriously injure someone, close to the 51 we saw in 2025. Hunting Park, Logan Square and Olney carry the most, and the highest single street is West Girard Avenue at High School of the Future.

*Hand over. Next speaker opens slide 6 with "You’ve seen where we expect crashes."*

## Part 2 · Data cleaning, street context and model training

Slides 6–10 · about 1:18 · starts at 1:23 · Speaker: ______

**6 · Data cleaning**
You’ve seen where we expect crashes. Here’s how we prepared the data. We used one source per year and dropped records with bad locations. We kept weekdays from seven to four to cover the school day, and skipped July and August for summer break.

**7 · One street**
Here’s Stetson Middle School. We used eight hundred feet because Philadelphia used that distance in its school-zone study. We kept the parts of the streets along the campus within that distance, then matched crashes to each street.

**8 · Beyond 800 ft**
Students also walk beyond that buffer. We used the same years and school hours on both sides. At 113 campuses, none of the three crash types was reported inside. At 94 of those campuses, at least one was reported in the outer ring. These five dots show the crashes in Kensington High School’s outer ring.

**9 · Context**
So we added nearby crashes and road features. For serious crashes, AUC went from point five five with street history and year effects to point eight with those extra inputs.

**10 · Forecast**
We trained three Poisson models on 2016 to 2022, one for each crash type. We tested on 2023 to 2025, then trained again through 2025 to make the 2026 forecasts.

*Hand over. Next speaker opens slide 11 with "Adding the three forecasts gives each street one danger score."*

## Part 3 · What the forecast finds

Slides 11–14 · about 1:03 · starts at 2:41 · Speaker: ______

**11 · Top ten**
Adding the three forecasts gives each street one danger score. Six of the ten most dangerous school streets for 2026 are on Broad Street, and the top ten percent of streets carry 43 percent of the expected danger.

**12 · Income**
Low-income tracts hold 43 percent of school streets, but had 52 percent of serious school-hour crashes in 2023 to 2025 and hold half of our 2026 top ten percent. High-income tracts: 28 percent of streets, 20 percent of both. Protection should start with low-income school streets.

**13 · Schools**
District high schools have 16 percent of school streets but a quarter of the top ten percent; a high-school street carries 1.5 times the danger of a K-8 street. K-8 schools are 40 percent of streets and a quarter of the list.

**14 · Big roads**
The road matters most. Major arterials are 11 percent of school streets but two thirds of our top ten percent. Local streets are 41 percent of school streets and none of it.

*Hand over. Next speaker opens slide 15 with "How can the city use this?"*

## Part 4 · How the city uses it, and who wins and who pays

Slides 15–18 · about 1:17 · starts at 3:44 · Speaker: ______

**15 · Use it**
How can the city use this? Refit and publish the list every January. Put police and crossing guards on the top streets at arrival and dismissal. Alert parents and map safer routes. Fund more school buses where walking is most dangerous. And add speed cameras, which state law now allows.

**16 · The law**
In 2023 Pennsylvania let Philadelphia run speed cameras in five school zones at a time, and in 2025 the city named seven pilot zones from past crash counts. Six of them are already in our top fifty. When the cameras move, a forecast shows where danger is heading.

**17 · Who wins, who pays**
Who wins? Students on flagged streets: half of those streets are in low-income tracts, where more households walk without a car. Who pays? If cameras follow, drivers fined in poorer tracts. Who is hurt when we are wrong? Crash-free low-income streets get 2.9 times the false alarms, and K-8 schools are missed: one in ten of their crash streets is flagged. So: warnings before fines, fines into traffic calming, and review slots for K-8 schools.

**18 · Thank you**
This is our forecast for every school zone in Philadelphia next year. Thank you. We are happy to take questions.

## Backup, for questions

### Part 1 speaker answers

**27 · Data**
Crashes from OpenDataPhilly and the city's transportation office, 2013 to 2025; school parcels, street centerlines, speed limits and signals; SEPTA bus ridership and ACS income by tract. National figures from NHTSA.

### Part 2 speaker answers

**19 · Ranking**
On the test years the forecast separates the streets that go on to have a school-hour pedestrian or serious crash with an AUC of 0.805. The city's five-year count gets 0.722. The gap holds for each crash type and is widest for serious crashes.

**25 · Checks**
Every check the brief asks for: out-of-time testing, leave-one-council-district-out, Moran's I on residuals with neighbours whose zones do not overlap, confusion matrices and year-by-year results. MAPE is undefined because most counts are zero.

**26 · Calibration**
By decile of the forecast, predicted and observed school-hour points line up. In the top decile the forecast was 1.80 points a street-year and the observed 1.74.

### Part 3 speaker answers

**20 · Reach**
We replayed six years, 2020 to 2025, picking sites each year under the same rules, with every forecast trained only on earlier years. The longer the list, the more the forecast wins: ten percent more crash points in the top 18 streets a year, twenty percent more in the top 91.

**21 · Five**
At exactly five sites, no method wins every year. Over six years the count caught 143 points, the forecast 128, and a rule that needs a street to rank high on both lists caught 130. Single years swing by twenty points.

**22 · 2026 sites**
If asked where the cameras should go in 2026: after skipping streets that already have corridor cameras, the five candidates start with Freire Charter on Market Street and a school at 5612 Greene Street on West Chelten Avenue. Two are already pilot zones.

### Part 4 speaker answers

**23 · Errors**
Who is hurt when it is wrong? A crash-free low-income street is flagged 2.9 times as often as a high-income one, against 2.0 times for the count. And district K-8 schools are missed: only one in ten of their crash streets is flagged.

**24 · Safeguards**
Refit and publish every year. Show the five-year count beside the forecast. Label existing cameras and record when they start. Keep the 60-day warning and put fines into permanent traffic calming. Report the income mix every year, with review slots for K-8 schools.
