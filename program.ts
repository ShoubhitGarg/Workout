// name | sets | target | RPE | rest seconds | substitution
const p=(s:string)=>s.trim().split('\n').map(l=>{const [name,n,target,rpe,rest,sub]=l.split('|');return{name,n:+n,target,rpe,rest:+rest,sub}})
export const DAYS=[
{title:'Rest and recovery',focus:'Walking, mobility, active recovery',ex:[]},
{title:'Upper A',focus:'Strength and aesthetics',ex:p(`Bench Press|4|5–7|8–9|180|Machine / DB Press
Chest-Supported Row|4|6–8|8|120|Barbell Row / DB Row
DB Lateral Raise|3|12–15|9|90|Cable Lateral Raise
Overhead Triceps Extension|3|10–12|9|90|Triceps Pressdown
Incline DB Biceps Curl|3|10–12|9|90|Hammer Curl
Face Pull|3|15–20|9|60|Reverse Pec Deck`)},
{title:'Lower A',focus:'Strength and athletic power',ex:p(`Barbell Back Squat|4|5–7|8–9|180|Leg Press / Front Squat
Romanian Deadlift|3|6–8|8|120|DB RDL / Hip Thrust
Bulgarian Split Squat|3|8–10 per leg|9|90|Reverse Lunge
Standing Calf Raise|3|10–15|9|60|Seated Calf Raise
Athletic Conditioning Finisher|6|30s on / 30s off, 6–8 rounds|9|30|Bike / Rower / KB Swing`)},
{title:'Endurance and core',focus:'Athletic endurance',ex:p(`Zone 2 Cardio|1|25–30 min|5–6|0|Rower / Cycling
Hanging Knee / Leg Raise|3|10–15|8–9|60|Cable Crunch
Pallof Press / Plank|3|30–45 sec|8|60|Suitcase Carry
Farmer's Carry|3|30–40 steps|8|60|Heavy DB Carry
Mobility & Thoracic Openers|1|10 min|–|0|Hip / Spine Mobility
Cable Crunch|3|10–15 (2–3 sets)|8–9|60|Ab Wheel Rollout`)},
{title:'Upper B',focus:'Hypertrophy and V-taper',ex:p(`Incline DB Press|4|8–10 (3–4 sets)|8–9|120|Barbell Incline
Pull-Ups or Lat Pulldown|4|8–12 (3–4 sets)|8–9|120|Neutral Pulldown
Standing DB Overhead Press|3|6–8|8|120|Seated DB Press
Cable Lateral Raise|3|15–20|9|90|DB Lateral Raise
Hammer Curl|3|10–12|9|60|Incline DB Curl
Triceps Pressdown|3|12–15|9|60|Skullcrusher
Reverse Wrist Curl|2|12–15|8–9|60|DB Wrist Curl`)},
{title:'Lower B',focus:'Posterior chain and carries',ex:p(`Trap Bar Deadlift or Hip Thrust|4|6–10 (3–4 sets)|8–9|180|Leg Press / RDL
Seated or Lying Leg Curl|3|10–15|9|90|Nordic Ham Curl
Leg Extension|3|12–15|9|60|Goblet Squat
Loaded Sled Push or Carry|4|20–30 m|8|90|Farmer's Walk
EMOM Finisher (Pushups / KB Swings)|8|6–8 min EMOM|8–9|60|Burpees / Air Squats
Seated Calf Raise|3|12–15|8–9|60|Standing Calf Raise`)},
{title:'Full body and MetCon',focus:'Functional conditioning',ex:p(`Weighted Push-Up or Dip|3|8–15|8–9|90|Flat DB Press
Single-Arm DB Row|3|10–12 per side|8–9|90|Inverted Row
Goblet Squat or Step-Up|3|10–12 per leg|8|90|Reverse Lunge
Kettlebell Swing / Hinge|3|12–15|8|60|DB RDL
Metabolic Conditioning Circuit|3|40s work / 20s rest, 3 rounds|8–9|60|Rower / KB / Burpees`)}]
