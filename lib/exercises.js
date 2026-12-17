// Exercise library served by /api/exercises and used by the plan generator.
// muscle: chest | back | shoulders | biceps | triceps | quads | hamstrings | glutes | calves | core | cardio
// equipment: bodyweight | dumbbell | kettlebell | barbell | machine | cable
// level: beginner | intermediate | advanced

const ex = (id, name, muscle, equipment, level, instructions, type = 'strength') => ({
  id, name, muscle, equipment, level, type, instructions,
});

export const EXERCISES = [
  // Chest
  ex('barbell-bench-press', 'Barbell Bench Press', 'chest', 'barbell', 'intermediate', 'Lie on a flat bench, lower the bar to mid-chest with elbows at about 45°, then press it back up to lockout.'),
  ex('incline-dumbbell-press', 'Incline Dumbbell Press', 'chest', 'dumbbell', 'beginner', 'On a 30° incline bench, press the dumbbells up over your upper chest and lower them under control.'),
  ex('dumbbell-fly', 'Dumbbell Fly', 'chest', 'dumbbell', 'beginner', 'With a slight bend in the elbows, open your arms wide until you feel a chest stretch, then squeeze them back together.'),
  ex('push-up', 'Push-up', 'chest', 'bodyweight', 'beginner', 'Hands just wider than shoulders, body in a straight line. Lower your chest to the floor and push back up.'),
  ex('incline-push-up', 'Incline Push-up', 'chest', 'bodyweight', 'beginner', 'Hands on a bench or sturdy table, keep your body straight and lower your chest to the edge.'),
  ex('decline-push-up', 'Decline Push-up', 'chest', 'bodyweight', 'intermediate', 'Feet raised on a bench or step, perform a push-up keeping your core tight.'),
  ex('cable-crossover', 'Cable Crossover', 'chest', 'cable', 'intermediate', 'From high pulleys, bring the handles down and together in front of your hips, then return slowly.'),
  ex('chest-dip', 'Chest Dip', 'chest', 'bodyweight', 'advanced', 'On parallel bars, lean forward and lower until your shoulders are just below your elbows, then press up.'),
  ex('machine-chest-press', 'Machine Chest Press', 'chest', 'machine', 'beginner', 'Adjust the seat so the handles line up with mid-chest. Press forward and return slowly.'),

  // Back
  ex('deadlift', 'Deadlift', 'back', 'barbell', 'advanced', 'Bar over mid-foot, flat back, push the floor away and stand tall. Lower the bar by hinging at the hips.'),
  ex('barbell-row', 'Barbell Row', 'back', 'barbell', 'intermediate', 'Hinge to about 45°, pull the bar to your lower ribs and squeeze your shoulder blades together.'),
  ex('one-arm-dumbbell-row', 'One-arm Dumbbell Row', 'back', 'dumbbell', 'beginner', 'One knee and hand on a bench, row the dumbbell to your hip and lower it under control.'),
  ex('pull-up', 'Pull-up', 'back', 'bodyweight', 'intermediate', 'Hang with an overhand grip, pull until your chin clears the bar, lower all the way down.'),
  ex('lat-pulldown', 'Lat Pulldown', 'back', 'cable', 'beginner', 'Pull the bar to your upper chest, leading with the elbows, and let it rise slowly.'),
  ex('seated-cable-row', 'Seated Cable Row', 'back', 'cable', 'beginner', 'Sit tall, pull the handle to your stomach, pause, then extend your arms without rounding your back.'),
  ex('inverted-row', 'Inverted Row', 'back', 'bodyweight', 'beginner', 'Under a low bar or table, keep your body straight and pull your chest up to the bar.'),
  ex('superman', 'Superman Hold', 'back', 'bodyweight', 'beginner', 'Lying face down, lift your arms, chest and legs off the floor and hold, squeezing your upper back.'),
  ex('kettlebell-row', 'Kettlebell Gorilla Row', 'back', 'kettlebell', 'intermediate', 'In a wide hinge with two kettlebells on the floor, alternate rowing each bell to your hip.'),

  // Shoulders
  ex('overhead-press', 'Overhead Press', 'shoulders', 'barbell', 'intermediate', 'Standing, press the bar from your collarbone to overhead, moving your head through at the top.'),
  ex('dumbbell-shoulder-press', 'Dumbbell Shoulder Press', 'shoulders', 'dumbbell', 'beginner', 'Seated or standing, press the dumbbells from shoulder height to overhead.'),
  ex('lateral-raise', 'Lateral Raise', 'shoulders', 'dumbbell', 'beginner', 'Raise the dumbbells out to the sides to shoulder height with a slight elbow bend.'),
  ex('arnold-press', 'Arnold Press', 'shoulders', 'dumbbell', 'intermediate', 'Start with palms facing you, rotate them outward as you press overhead.'),
  ex('face-pull', 'Face Pull', 'shoulders', 'cable', 'beginner', 'Using a rope at face height, pull towards your forehead and spread the rope apart.'),
  ex('prone-ytw-raise', 'Prone Y-T-W Raise', 'shoulders', 'bodyweight', 'beginner', 'Lying face down, lift your arms into a Y, then a T, then a W shape, pausing at the top of each.'),
  ex('pike-push-up', 'Pike Push-up', 'shoulders', 'bodyweight', 'intermediate', 'Hips high in an inverted V, bend your elbows to bring your head towards the floor and press back.'),

  // Biceps
  ex('barbell-curl', 'Barbell Curl', 'biceps', 'barbell', 'beginner', 'Elbows pinned at your sides, curl the bar to your shoulders and lower slowly.'),
  ex('dumbbell-curl', 'Dumbbell Curl', 'biceps', 'dumbbell', 'beginner', 'Curl the dumbbells, turning your palms up as you lift.'),
  ex('hammer-curl', 'Hammer Curl', 'biceps', 'dumbbell', 'beginner', 'Palms facing each other, curl the dumbbells without swinging.'),
  ex('cable-curl', 'Cable Curl', 'biceps', 'cable', 'beginner', 'From a low pulley, curl the bar up and keep tension on the way down.'),
  ex('chin-up', 'Chin-up', 'biceps', 'bodyweight', 'intermediate', 'Underhand grip, pull your chin over the bar and lower fully.'),

  // Triceps
  ex('close-grip-bench-press', 'Close-grip Bench Press', 'triceps', 'barbell', 'intermediate', 'Hands shoulder-width apart, lower the bar to your lower chest with elbows tucked.'),
  ex('tricep-pushdown', 'Tricep Pushdown', 'triceps', 'cable', 'beginner', 'Elbows at your sides, push the bar or rope down to full extension.'),
  ex('overhead-dumbbell-extension', 'Overhead Dumbbell Extension', 'triceps', 'dumbbell', 'beginner', 'Hold one dumbbell overhead with both hands, lower it behind your head and extend.'),
  ex('skull-crusher', 'Skull Crusher', 'triceps', 'barbell', 'intermediate', 'Lying on a bench, lower an EZ bar towards your forehead by bending only at the elbows.'),
  ex('bench-dip', 'Bench Dip', 'triceps', 'bodyweight', 'beginner', 'Hands on a bench behind you, lower your hips by bending your elbows, then press up.'),
  ex('diamond-push-up', 'Diamond Push-up', 'triceps', 'bodyweight', 'intermediate', 'Push-up with your hands together under your chest, forming a diamond.'),

  // Quads
  ex('back-squat', 'Back Squat', 'quads', 'barbell', 'intermediate', 'Bar on your upper back, sit down between your heels to at least parallel and drive up.'),
  ex('front-squat', 'Front Squat', 'quads', 'barbell', 'advanced', 'Bar resting on the front of your shoulders, elbows high, squat keeping your torso upright.'),
  ex('goblet-squat', 'Goblet Squat', 'quads', 'dumbbell', 'beginner', 'Hold a dumbbell at your chest and squat deep, keeping your chest up.'),
  ex('leg-press', 'Leg Press', 'quads', 'machine', 'beginner', 'Feet shoulder-width on the platform, lower until knees reach 90° and press back.'),
  ex('walking-lunge', 'Walking Lunge', 'quads', 'dumbbell', 'beginner', 'Step forward and lower your back knee towards the floor, then step through.'),
  ex('bulgarian-split-squat', 'Bulgarian Split Squat', 'quads', 'dumbbell', 'intermediate', 'Rear foot on a bench, lower straight down on the front leg and drive up.'),
  ex('leg-extension', 'Leg Extension', 'quads', 'machine', 'beginner', 'Extend your knees to straighten your legs, pause, then lower slowly.'),
  ex('bodyweight-squat', 'Bodyweight Squat', 'quads', 'bodyweight', 'beginner', 'Arms forward for balance, sit back and down, then stand up tall.'),
  ex('jump-squat', 'Jump Squat', 'quads', 'bodyweight', 'intermediate', 'Squat down, then jump explosively and land softly into the next rep.'),

  // Hamstrings
  ex('romanian-deadlift', 'Romanian Deadlift', 'hamstrings', 'barbell', 'intermediate', 'Soft knees, push your hips back and slide the bar down your thighs until you feel a hamstring stretch.'),
  ex('dumbbell-romanian-deadlift', 'Dumbbell Romanian Deadlift', 'hamstrings', 'dumbbell', 'beginner', 'Same hinge as the barbell version, holding a dumbbell in each hand.'),
  ex('leg-curl', 'Lying Leg Curl', 'hamstrings', 'machine', 'beginner', 'Curl the pad towards your glutes, then lower it slowly.'),
  ex('good-morning', 'Good Morning', 'hamstrings', 'barbell', 'intermediate', 'Bar on your back, hinge forward with a flat back until your torso is near parallel.'),
  ex('kettlebell-swing', 'Kettlebell Swing', 'hamstrings', 'kettlebell', 'intermediate', 'Hike the bell back between your legs, then snap your hips forward to swing it to chest height.'),
  ex('single-leg-rdl', 'Single-leg Romanian Deadlift', 'hamstrings', 'bodyweight', 'beginner', 'Balance on one leg and hinge forward, reaching the other leg back behind you.'),
  ex('nordic-curl', 'Nordic Curl', 'hamstrings', 'bodyweight', 'advanced', 'Kneeling with your ankles anchored, lower your body forward as slowly as possible.'),

  // Glutes
  ex('hip-thrust', 'Barbell Hip Thrust', 'glutes', 'barbell', 'intermediate', 'Upper back on a bench, drive the bar up by squeezing your glutes until your hips are level.'),
  ex('dumbbell-hip-thrust', 'Dumbbell Hip Thrust', 'glutes', 'dumbbell', 'beginner', 'Hip thrust with a dumbbell resting on your hips.'),
  ex('glute-bridge', 'Glute Bridge', 'glutes', 'bodyweight', 'beginner', 'Lying on your back with knees bent, lift your hips and squeeze your glutes at the top.'),
  ex('cable-kickback', 'Cable Kickback', 'glutes', 'cable', 'beginner', 'With an ankle strap, kick your leg straight back without arching your lower back.'),
  ex('step-up', 'Dumbbell Step-up', 'glutes', 'dumbbell', 'beginner', 'Step onto a box with one foot and drive through that heel to stand up.'),

  // Calves
  ex('standing-calf-raise', 'Standing Calf Raise', 'calves', 'bodyweight', 'beginner', 'On the edge of a step, rise onto your toes and lower your heels below the step.'),
  ex('dumbbell-calf-raise', 'Dumbbell Calf Raise', 'calves', 'dumbbell', 'beginner', 'Calf raise holding a dumbbell in one or both hands.'),
  ex('seated-calf-raise', 'Seated Calf Raise', 'calves', 'machine', 'beginner', 'Seated with the pad on your knees, raise your heels as high as possible.'),

  // Core
  ex('plank', 'Plank', 'core', 'bodyweight', 'beginner', 'On your forearms and toes, hold a straight line from head to heels.'),
  ex('dead-bug', 'Dead Bug', 'core', 'bodyweight', 'beginner', 'On your back, lower the opposite arm and leg while keeping your lower back on the floor.'),
  ex('russian-twist', 'Russian Twist', 'core', 'bodyweight', 'beginner', 'Seated and leaning back, rotate your torso from side to side.'),
  ex('hanging-leg-raise', 'Hanging Leg Raise', 'core', 'bodyweight', 'intermediate', 'Hang from a bar and raise your legs to hip height or higher without swinging.'),
  ex('cable-crunch', 'Cable Crunch', 'core', 'cable', 'beginner', 'Kneeling at a high pulley, crunch your ribs towards your hips.'),
  ex('ab-wheel-rollout', 'Ab Wheel Rollout', 'core', 'bodyweight', 'advanced', 'From your knees, roll the wheel forward as far as you can control and pull back.'),

  // Cardio
  ex('treadmill-run', 'Treadmill Run', 'cardio', 'machine', 'beginner', 'Steady run at a pace where you can still speak in short sentences.', 'cardio'),
  ex('rowing-machine', 'Rowing Machine', 'cardio', 'machine', 'beginner', 'Drive with the legs, then lean back and pull the handle to your ribs.', 'cardio'),
  ex('stationary-bike', 'Stationary Bike', 'cardio', 'machine', 'beginner', 'Moderate resistance, keep a steady cadence.', 'cardio'),
  ex('jump-rope', 'Jump Rope', 'cardio', 'bodyweight', 'beginner', 'Small hops on the balls of your feet, turning the rope with your wrists.', 'cardio'),
  ex('jumping-jacks', 'Jumping Jacks', 'cardio', 'bodyweight', 'beginner', 'Jump your feet out while raising your arms overhead, then return.', 'cardio'),
  ex('mountain-climber', 'Mountain Climber', 'cardio', 'bodyweight', 'beginner', 'In a push-up position, drive your knees towards your chest one at a time, quickly.', 'cardio'),
  ex('burpee', 'Burpee', 'cardio', 'bodyweight', 'intermediate', 'Squat, kick your feet back to a plank, push-up, jump your feet in and jump up.', 'cardio'),
  ex('kettlebell-snatch', 'Kettlebell Snatch', 'cardio', 'kettlebell', 'advanced', 'Swing the bell and punch it overhead in one motion, alternating arms.', 'cardio'),
];

// Exercises with no start/finish photos in the free-exercise-db dataset.
const NO_PHOTOS = new Set(['pike-push-up', 'prone-ytw-raise', 'burpee', 'jumping-jacks']);

// Photos from Wikimedia Commons (mostly women, so the library isn't all men). These need
// a credit line. Exercises listed with one photo show a single key position.
const C = 'https://commons.wikimedia.org/wiki/File:';
const COMMONS_PHOTOS = {
  'ab-wheel-rollout': { by: 'Nenad Stojkovic', license: 'CC BY 2.0', file: 'Woman_doing_exercises_with_an_ab_wheel_and_ankle_weights_on_a_yoga_mat_in_the_park._(51540571665).jpg' },
  'plank': { by: 'Nenad Stojkovic', license: 'CC BY 2.0', file: 'Woman_exercising_in_the_gym.jpg' },
  'treadmill-run': { by: 'Nenad Stojkovic', license: 'CC BY 2.0', file: 'Young_blonde_woman_running_on_a_treadmill_in_the_gym.jpg' },
  'hammer-curl': { by: 'PTPioneer', license: 'CC BY 2.0', file: 'Girl_doing_one_arm_dumbbell_curl_exercise.jpg' },
  'goblet-squat': { by: 'PTPioneer', license: 'CC BY 2.0', file: 'Girl_doing_stability_ball_squats_with_kettle_bell.jpg' },
  'dumbbell-shoulder-press': { by: 'PTPioneer', license: 'CC BY 2.0', file: 'Personal_training_military_press_with_dumbbells.jpg' },
  'tricep-pushdown': { by: 'PTPioneer', license: 'CC BY 2.0', file: 'Role_doing_cable_tricep_extension_exercise.jpg' },
  'walking-lunge': { by: 'Tyler Read', license: 'CC BY 2.0', file: 'Dumbbell_lunges.jpg' },
  'barbell-curl': { by: 'Sergio Savarese', license: 'CC BY 2.0', file: 'Amanda_Françozo_At_The_Runner_Sports-12.jpg' },
  'dumbbell-curl': { by: 'Cpl. Courtney C. White, USMC', license: 'Public domain', file: 'First_Lt._Jennifer_Silvers_does_bicep_curls_at_Air_Station_Fitness_Center_USMC-110816-F-2786W-001.jpg' },
  'dumbbell-romanian-deadlift': { by: 'GeorgeStepanek', license: 'CC BY-SA 3.0', file: 'DumbbellDeadlift.JPG', photos: 2 },
};

// Each exercise gets a photo demo (start and finish position, stored in /media/exercises;
// from the public-domain free-exercise-db project unless credited above) and a video link.
for (const e of EXERCISES) {
  const commons = COMMONS_PHOTOS[e.id];
  const count = NO_PHOTOS.has(e.id) ? 0 : commons ? commons.photos || 1 : 2;
  e.images = Array.from({ length: count }, (_, n) => `/media/exercises/${e.id}/${n}.jpg`);
  if (commons) e.credit = { by: commons.by, license: commons.license, url: C + commons.file };
  e.videoUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to do ${e.name} proper form`)}`;
}

export const MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core', 'cardio'];
export const EQUIPMENT = ['bodyweight', 'dumbbell', 'kettlebell', 'barbell', 'machine', 'cable'];
export const LEVELS = ['beginner', 'intermediate', 'advanced'];

// What each "equipment access" choice in the plan generator allows.
export const EQUIPMENT_ACCESS = {
  bodyweight: ['bodyweight'],
  home: ['bodyweight', 'dumbbell', 'kettlebell'],
  gym: EQUIPMENT,
};
