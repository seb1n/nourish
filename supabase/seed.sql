-- NourishQuest Seed Data
-- 2 Skill Paths, 12 Lessons (6 per path), each with 6 step types

-- =============================================================================
-- SKILL PATHS
-- =============================================================================

INSERT INTO public.skill_paths (id, name, description, icon_name, order_index, is_free) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Kitchen Fundamentals', 'Master the essential skills every home cook needs. From knife safety to your first complete meal.', 'chef-hat', 1, true),
  ('22222222-2222-2222-2222-222222222222', 'Healthy Bowls & Salads', 'Learn to build nutritious, delicious bowls and salads with perfect grains, proteins, and dressings.', 'salad', 2, true);

-- =============================================================================
-- PATH 1: KITCHEN FUNDAMENTALS — 6 LESSONS
-- =============================================================================

-- Lesson 1: Kitchen Safety & Hygiene
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000001', '11111111-1111-1111-1111-111111111111',
 'Kitchen Safety & Hygiene',
 'Learn the golden rules of kitchen safety and proper hygiene before you start cooking.',
 1, 1, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Why Kitchen Safety Matters",
      "body": "The kitchen is one of the most common places for household injuries, but nearly all of them are preventable. Before you even turn on the stove, you should know how to handle sharp tools, avoid cross-contamination, and keep your workspace clean. Always wash your hands with warm soapy water for at least 20 seconds before handling food. Keep raw meats separated from vegetables and ready-to-eat items using different cutting boards. A safe kitchen is a fun kitchen — these habits will become second nature in no time."
    },
    {
      "type": "quiz",
      "question": "How long should you wash your hands before handling food?",
      "options": [
        {"id": "a", "text": "5 seconds"},
        {"id": "b", "text": "10 seconds"},
        {"id": "c", "text": "20 seconds"},
        {"id": "d", "text": "60 seconds"}
      ],
      "correct_option_id": "c",
      "explanation": "Health authorities recommend scrubbing your hands for at least 20 seconds — about the time it takes to hum 'Happy Birthday' twice."
    },
    {
      "type": "matching",
      "instruction": "Match each safety rule to its reason.",
      "pairs": [
        {"left": "Separate cutting boards", "right": "Prevent cross-contamination"},
        {"left": "Dry hands before plugging in appliances", "right": "Avoid electrical shock"},
        {"left": "Turn pot handles inward", "right": "Prevent accidental spills"},
        {"left": "Use oven mitts", "right": "Protect from burns"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put these steps in the correct order for entering the kitchen and starting to cook.",
      "time_limit_seconds": 30,
      "steps": [
        "Tie back long hair and remove dangling jewelry",
        "Wash hands with warm soapy water for 20 seconds",
        "Put on a clean apron",
        "Sanitize your work surface",
        "Gather your ingredients and tools"
      ]
    },
    {
      "type": "practice",
      "prompt": "Set up your clean workspace: wash your hands, wipe down your countertop, and lay out a cutting board and knife. Take a photo of your ready-to-go station!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Keeping a clean kitchen isn't just about food safety — studies show that a tidy cooking space reduces stress and makes you more likely to cook healthy meals at home."
    }
  ]
}
$$::jsonb,
 'A clean kitchen leads to cleaner eating habits and less stress.',
 true);

-- Lesson 2: Essential Knife Cuts
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000002', '11111111-1111-1111-1111-111111111111',
 'Essential Knife Cuts',
 'Learn the three most important knife cuts: dice, mince, and slice.',
 1, 2, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Dice, Mince & Slice",
      "body": "Consistent knife cuts aren't just about looks — they ensure your food cooks evenly. A dice produces uniform cubes (usually 1/4 to 1/2 inch), perfect for salsas and soups. A mince creates very fine pieces, ideal for garlic and herbs where you want the flavor to distribute evenly. A slice gives you flat, even pieces of varying thickness, great for onions and tomatoes. Always use a sharp knife — dull blades require more force and are actually more dangerous because they slip. Curl your non-cutting fingers into a 'claw' grip to keep fingertips safely tucked away."
    },
    {
      "type": "quiz",
      "question": "Which knife cut produces the finest, smallest pieces?",
      "options": [
        {"id": "a", "text": "Dice"},
        {"id": "b", "text": "Julienne"},
        {"id": "c", "text": "Mince"},
        {"id": "d", "text": "Slice"}
      ],
      "correct_option_id": "c",
      "explanation": "Mincing creates the smallest pieces of all standard cuts, which is why it's used for garlic and fresh herbs so the flavor distributes evenly."
    },
    {
      "type": "matching",
      "instruction": "Match each knife cut to its best use.",
      "pairs": [
        {"left": "Dice", "right": "Soup vegetables and salsas"},
        {"left": "Mince", "right": "Garlic and fresh herbs"},
        {"left": "Slice", "right": "Tomatoes and onion rings"},
        {"left": "Chiffonade", "right": "Basil ribbons for garnish"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Arrange the proper steps for dicing an onion.",
      "time_limit_seconds": 30,
      "steps": [
        "Cut the onion in half through the root end",
        "Peel off the papery skin",
        "Make horizontal cuts toward the root without cutting through",
        "Make vertical cuts from top to root",
        "Slice across to produce even dice"
      ]
    },
    {
      "type": "practice",
      "prompt": "Practice your dice cut: take a carrot or potato and cut it into roughly even 1/2-inch cubes. Take a photo of your diced pieces!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Cutting your own vegetables instead of buying pre-cut saves money and preserves more nutrients — many vitamins start degrading once produce is cut and exposed to air."
    }
  ]
}
$$::jsonb,
 'A sharp knife is a safe knife — it requires less force and gives you more control.',
 true);

-- Lesson 3: How to Read a Recipe
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000003', '11111111-1111-1111-1111-111111111111',
 'How to Read a Recipe',
 'Decode recipe language so you can follow any recipe with confidence.',
 1, 3, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Decoding a Recipe",
      "body": "A recipe is a roadmap, and reading it properly before you start cooking is the single best habit you can build. Start by reading the entire recipe from top to bottom — this is called 'mise en place thinking.' Pay attention to the ingredient list: the order usually matches when each item is used. Notice prep instructions embedded in the ingredient list, like '1 cup onion, diced' — the dicing happens before you start cooking. Check the yield (how many servings), total time (prep plus cook), and any special equipment needed. Understanding recipe language like 'fold,' 'deglaze,' or 'until golden' prevents surprises mid-cook."
    },
    {
      "type": "quiz",
      "question": "What does 'mise en place' mean in cooking?",
      "options": [
        {"id": "a", "text": "Cook on high heat"},
        {"id": "b", "text": "Everything in its place — prep before cooking"},
        {"id": "c", "text": "A French dessert technique"},
        {"id": "d", "text": "Taste as you go"}
      ],
      "correct_option_id": "b",
      "explanation": "'Mise en place' is French for 'everything in its place.' It means prepping and measuring all your ingredients before you turn on the heat, so cooking goes smoothly."
    },
    {
      "type": "matching",
      "instruction": "Match each recipe term to its meaning.",
      "pairs": [
        {"left": "Fold", "right": "Gently combine without deflating"},
        {"left": "Deglaze", "right": "Add liquid to loosen browned bits from a pan"},
        {"left": "Blanch", "right": "Briefly boil then plunge into ice water"},
        {"left": "Simmer", "right": "Cook just below boiling with small bubbles"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "What's the correct order for approaching a new recipe?",
      "time_limit_seconds": 30,
      "steps": [
        "Read the entire recipe from start to finish",
        "Check that you have all ingredients and equipment",
        "Prep and measure all ingredients (mise en place)",
        "Follow the cooking steps in order"
      ]
    },
    {
      "type": "practice",
      "prompt": "Find a recipe online or in a book. Read it fully, then lay out all the ingredients measured and prepped (mise en place). Take a photo of your ingredient setup!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Reading the full recipe before cooking reduces food waste — you'll know exactly what you need and won't overbuy at the store."
    }
  ]
}
$$::jsonb,
 'Prepping ingredients before you cook (mise en place) makes the whole process calmer and more enjoyable.',
 true);

-- Lesson 4: Basic Seasoning & Tasting
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000004', '11111111-1111-1111-1111-111111111111',
 'Basic Seasoning & Tasting',
 'Discover how salt, acid, fat, and heat transform your food — and learn to taste as you go.',
 1, 4, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "The Four Pillars of Flavor",
      "body": "Great cooking comes down to balancing four elements: salt, fat, acid, and heat. Salt enhances natural flavors and should be added in layers throughout cooking, not just at the end. Fat (butter, olive oil, coconut oil) carries flavor and creates richness. Acid (lemon juice, vinegar, tomatoes) brightens dishes and cuts through heaviness. Heat determines texture — high heat for a crispy sear, low heat for tender braises. The most important skill is tasting as you go: dip a clean spoon, taste, and adjust. If something tastes flat, it probably needs salt or acid."
    },
    {
      "type": "quiz",
      "question": "If your dish tastes flat and one-dimensional, what should you try adding first?",
      "options": [
        {"id": "a", "text": "More sugar"},
        {"id": "b", "text": "A pinch of salt or a squeeze of acid (lemon/vinegar)"},
        {"id": "c", "text": "More butter"},
        {"id": "d", "text": "More cooking time"}
      ],
      "correct_option_id": "b",
      "explanation": "Flat-tasting food almost always needs salt to amplify existing flavors, or a touch of acid to add brightness and contrast."
    },
    {
      "type": "matching",
      "instruction": "Match each flavor element to what it does in a dish.",
      "pairs": [
        {"left": "Salt", "right": "Enhances and amplifies natural flavors"},
        {"left": "Fat", "right": "Carries flavor and adds richness"},
        {"left": "Acid", "right": "Brightens and balances heavy dishes"},
        {"left": "Heat", "right": "Develops texture and caramelization"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put these seasoning steps in order when making a simple sautéed vegetable dish.",
      "time_limit_seconds": 30,
      "steps": [
        "Season vegetables with a pinch of salt before cooking",
        "Heat fat (oil or butter) in the pan",
        "Cook vegetables, tasting partway through",
        "Adjust salt if needed near the end",
        "Finish with a squeeze of lemon juice"
      ]
    },
    {
      "type": "practice",
      "prompt": "Cook a simple vegetable (like broccoli or green beans) and practice seasoning in layers: salt at the start, taste halfway, adjust, and finish with a squeeze of lemon. Photo your finished plate!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Using acid (lemon juice, vinegar) to brighten food can help you reduce the amount of salt you need while still getting bold, satisfying flavor."
    }
  ]
}
$$::jsonb,
 'Season in layers and taste as you go — your palate is the best kitchen tool you have.',
 true);

-- Lesson 5: Cooking Methods Overview
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000005', '11111111-1111-1111-1111-111111111111',
 'Cooking Methods Overview',
 'Understand the four core cooking methods: sauté, boil, roast, and grill.',
 1, 5, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Sauté, Boil, Roast & Grill",
      "body": "Every recipe uses one or more basic cooking methods, and understanding them unlocks your ability to improvise. Sautéing uses a small amount of fat over medium-high heat to cook food quickly — perfect for vegetables and thin cuts of protein. Boiling is great for pasta, grains, and blanching vegetables; the key is using enough water and salting it generously. Roasting uses dry, indirect oven heat (typically 375–425°F) to caramelize surfaces and cook evenly — ideal for root vegetables, chicken, and fish. Grilling applies direct high heat from below, creating char and smoky flavor. Each method changes the flavor and texture of the same ingredient dramatically."
    },
    {
      "type": "quiz",
      "question": "Which cooking method uses dry, indirect heat in an oven to caramelize food?",
      "options": [
        {"id": "a", "text": "Sauté"},
        {"id": "b", "text": "Boil"},
        {"id": "c", "text": "Roast"},
        {"id": "d", "text": "Steam"}
      ],
      "correct_option_id": "c",
      "explanation": "Roasting uses the oven's dry, indirect heat to surround food evenly, producing caramelized exteriors and tender interiors."
    },
    {
      "type": "matching",
      "instruction": "Match each cooking method to its ideal use case.",
      "pairs": [
        {"left": "Sauté", "right": "Quickly cooking sliced mushrooms in a pan"},
        {"left": "Boil", "right": "Cooking dried pasta until al dente"},
        {"left": "Roast", "right": "Caramelizing a tray of root vegetables"},
        {"left": "Grill", "right": "Charring corn on the cob over flame"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Arrange the correct steps for roasting vegetables in the oven.",
      "time_limit_seconds": 30,
      "steps": [
        "Preheat the oven to 400°F (200°C)",
        "Cut vegetables into even-sized pieces",
        "Toss with oil, salt, and pepper",
        "Spread in a single layer on a baking sheet",
        "Roast for 25–35 minutes, flipping halfway"
      ]
    },
    {
      "type": "practice",
      "prompt": "Pick one cooking method and cook a single vegetable with it (e.g., sauté zucchini or roast broccoli). Take a photo of the finished result!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Roasting and grilling vegetables brings out their natural sweetness through caramelization, making healthy food taste indulgent without added sugar."
    }
  ]
}
$$::jsonb,
 'Roasting vegetables brings out natural sweetness — a great way to make healthy food taste amazing.',
 true);

-- Lesson 6: Your First Complete Meal
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000006', '11111111-1111-1111-1111-111111111111',
 'Your First Complete Meal',
 'Put it all together and cook aglio e olio — pasta with garlic and olive oil.',
 1, 6, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Pasta Aglio e Olio",
      "body": "Aglio e olio is Italian for 'garlic and oil,' and it's one of the simplest yet most satisfying meals you can make. It uses just five ingredients: spaghetti, garlic, extra-virgin olive oil, red pepper flakes, and parsley. The magic is in technique: you gently cook thinly sliced garlic in olive oil over low heat until it's golden (never brown — burnt garlic is bitter). Meanwhile, cook your pasta in well-salted water until al dente and save a cup of that starchy pasta water. Tossing the drained pasta with the garlic oil and a splash of pasta water creates a silky, emulsified sauce that clings to every strand. This dish teaches you timing, heat control, and the power of simplicity."
    },
    {
      "type": "quiz",
      "question": "Why do you save pasta water when making aglio e olio?",
      "options": [
        {"id": "a", "text": "To rinse the garlic"},
        {"id": "b", "text": "The starch helps create a silky, emulsified sauce"},
        {"id": "c", "text": "To cool down the olive oil"},
        {"id": "d", "text": "It adds salt flavor only"}
      ],
      "correct_option_id": "b",
      "explanation": "Pasta water is starchy, and that starch acts as an emulsifier — it binds the oil and water together into a smooth, clingy sauce instead of a greasy puddle."
    },
    {
      "type": "matching",
      "instruction": "Match each ingredient to its role in aglio e olio.",
      "pairs": [
        {"left": "Garlic", "right": "The primary aromatic flavor base"},
        {"left": "Olive oil", "right": "The fat that becomes the sauce"},
        {"left": "Pasta water", "right": "Starch that emulsifies the sauce"},
        {"left": "Red pepper flakes", "right": "Adds gentle heat and complexity"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put the aglio e olio cooking steps in the right order.",
      "time_limit_seconds": 30,
      "steps": [
        "Bring a large pot of salted water to a boil and cook spaghetti",
        "While pasta cooks, gently warm sliced garlic in olive oil over low heat",
        "Add red pepper flakes to the garlic oil when garlic turns light gold",
        "Reserve a cup of pasta water, then drain the pasta",
        "Toss pasta into the garlic oil with splashes of pasta water until silky"
      ]
    },
    {
      "type": "practice",
      "prompt": "Make aglio e olio! Cook spaghetti, prepare garlic oil, and toss it all together with pasta water. Plate it up and take a photo of your first complete meal!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Garlic contains allicin, a compound with anti-inflammatory and immune-boosting properties. Letting minced garlic sit for 10 minutes before cooking maximizes allicin formation."
    }
  ]
}
$$::jsonb,
 'Garlic is packed with allicin, a natural anti-inflammatory compound — let it rest after cutting to activate it.',
 true);

-- =============================================================================
-- PATH 2: HEALTHY BOWLS & SALADS — 6 LESSONS
-- =============================================================================

-- Lesson 7: Building a Balanced Bowl
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000007', '22222222-2222-2222-2222-222222222222',
 'Building a Balanced Bowl',
 'Learn the formula for a nourishing bowl: base, protein, vegetables, topping, and dressing.',
 1, 1, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "The Bowl Formula",
      "body": "A great bowl follows a simple formula: base + protein + vegetables + topping + dressing. Your base is a grain or green (rice, quinoa, mixed greens). Protein keeps you full — think grilled chicken, baked tofu, hard-boiled eggs, or chickpeas. Vegetables add fiber, vitamins, and color — aim for at least two different ones. Toppings provide texture and excitement: seeds, nuts, pickled onions, avocado, or crispy shallots. Finally, dressing ties everything together — even a simple drizzle of olive oil and lemon works. This formula is endlessly adaptable, letting you use whatever is in your fridge."
    },
    {
      "type": "quiz",
      "question": "What are the five components of a balanced bowl?",
      "options": [
        {"id": "a", "text": "Bread, cheese, meat, fruit, cream"},
        {"id": "b", "text": "Base, protein, vegetables, topping, dressing"},
        {"id": "c", "text": "Rice, chicken, lettuce, salt, oil"},
        {"id": "d", "text": "Grain, dairy, sugar, fat, fiber"}
      ],
      "correct_option_id": "b",
      "explanation": "The bowl formula — base, protein, vegetables, topping, dressing — gives you balance, variety, and flexibility in every meal."
    },
    {
      "type": "matching",
      "instruction": "Match each bowl component to an example ingredient.",
      "pairs": [
        {"left": "Base", "right": "Brown rice or quinoa"},
        {"left": "Protein", "right": "Grilled chicken or baked tofu"},
        {"left": "Vegetables", "right": "Roasted sweet potato and steamed broccoli"},
        {"left": "Topping", "right": "Toasted sesame seeds and sliced avocado"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Arrange the steps for assembling a balanced bowl.",
      "time_limit_seconds": 30,
      "steps": [
        "Place your grain or greens base in the bowl",
        "Add your cooked protein on one side",
        "Arrange vegetables around the bowl",
        "Sprinkle toppings for crunch and texture",
        "Drizzle dressing over everything"
      ]
    },
    {
      "type": "practice",
      "prompt": "Build a bowl using whatever you have at home: pick a base, a protein, at least two vegetables, a topping, and a dressing. Take a photo of your assembled bowl!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Eating from a bowl naturally encourages portion control and makes it easy to visualize balance — aim for roughly equal portions of each component."
    }
  ]
}
$$::jsonb,
 'Bowls make portion control visual and easy — aim for a fist-sized portion of each component.',
 true);

-- Lesson 8: Grains 101
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000008', '22222222-2222-2222-2222-222222222222',
 'Grains 101',
 'Master the art of cooking rice, quinoa, and couscous perfectly every time.',
 1, 2, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Rice, Quinoa & Couscous",
      "body": "Grains are the foundation of most bowls, and each cooks a little differently. White rice uses a 1:1.5 ratio of rice to water — bring to a boil, reduce to low, cover, and cook for 15 minutes, then let it steam off-heat for 5 minutes. Quinoa uses a 1:2 ratio and cooks in about 15 minutes; you know it's done when the little spiral 'tail' separates from the seed. Rinse quinoa first to remove its bitter natural coating (saponin). Couscous is the easiest — just pour boiling water or broth over it at a 1:1 ratio, cover for 5 minutes, then fluff with a fork. All three taste best when you cook them in broth instead of plain water and season with salt."
    },
    {
      "type": "quiz",
      "question": "Why should you rinse quinoa before cooking?",
      "options": [
        {"id": "a", "text": "To remove pesticides"},
        {"id": "b", "text": "To remove saponin, its naturally bitter coating"},
        {"id": "c", "text": "To make it cook faster"},
        {"id": "d", "text": "To change its color"}
      ],
      "correct_option_id": "b",
      "explanation": "Quinoa has a natural coating called saponin that tastes bitter and soapy. A quick rinse under cold water removes it, giving you clean, nutty-tasting grains."
    },
    {
      "type": "matching",
      "instruction": "Match each grain to its water ratio and cook time.",
      "pairs": [
        {"left": "White rice", "right": "1:1.5 ratio, 15 min + 5 min rest"},
        {"left": "Quinoa", "right": "1:2 ratio, 15 min until tails separate"},
        {"left": "Couscous", "right": "1:1 ratio, 5 min covered (no cook)"},
        {"left": "Brown rice", "right": "1:2 ratio, 40–45 min"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put the steps for cooking perfect quinoa in order.",
      "time_limit_seconds": 30,
      "steps": [
        "Rinse quinoa under cold water in a fine mesh strainer",
        "Combine quinoa and water (1:2 ratio) in a pot with a pinch of salt",
        "Bring to a boil, then reduce heat to low and cover",
        "Cook for 15 minutes until water is absorbed and tails are visible",
        "Remove from heat and let steam covered for 5 minutes, then fluff"
      ]
    },
    {
      "type": "practice",
      "prompt": "Cook one grain of your choice (rice, quinoa, or couscous) using the correct ratio and method. Fluff it up and take a photo of the finished grain!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Quinoa is one of the few plant foods that's a complete protein, containing all nine essential amino acids. It's an excellent base for vegetarian bowls."
    }
  ]
}
$$::jsonb,
 'Quinoa is a complete protein with all nine essential amino acids — perfect for plant-based meals.',
 true);

-- Lesson 9: Perfect Protein Prep
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000009', '22222222-2222-2222-2222-222222222222',
 'Perfect Protein Prep',
 'Learn to cook chicken breast, crispy tofu, and perfect hard-boiled eggs for your bowls.',
 1, 3, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Chicken, Tofu & Eggs",
      "body": "Protein is what makes your bowl satisfying and keeps you full for hours. For juicy chicken breast, the secret is even thickness: butterfly it or pound it to 3/4 inch, season generously, and cook over medium heat for 6–7 minutes per side until internal temp reaches 165°F. For crispy tofu, press extra-firm tofu for 15 minutes to remove moisture, cut into cubes, toss with cornstarch and a pinch of salt, and bake at 400°F for 25 minutes or pan-fry until golden. For perfect hard-boiled eggs, place eggs in a pot, cover with cold water, bring to a boil, then turn off the heat, cover, and let sit for 10–12 minutes before transferring to an ice bath. Each protein can be prepped ahead and stored in the fridge for 3–4 days."
    },
    {
      "type": "quiz",
      "question": "What's the key to making tofu crispy?",
      "options": [
        {"id": "a", "text": "Use silken tofu and fry it in deep oil"},
        {"id": "b", "text": "Press out moisture, coat with cornstarch, then bake or pan-fry"},
        {"id": "c", "text": "Boil it first, then grill on high heat"},
        {"id": "d", "text": "Freeze and thaw it three times"}
      ],
      "correct_option_id": "b",
      "explanation": "Pressing removes excess water (moisture is the enemy of crispiness), and cornstarch creates a thin coating that crisps up beautifully in the oven or pan."
    },
    {
      "type": "matching",
      "instruction": "Match each protein to its key cooking tip.",
      "pairs": [
        {"left": "Chicken breast", "right": "Pound to even thickness for uniform cooking"},
        {"left": "Extra-firm tofu", "right": "Press out moisture before cooking"},
        {"left": "Hard-boiled eggs", "right": "Start in cold water, use ice bath after"},
        {"left": "Chickpeas (canned)", "right": "Drain, dry, and roast at high heat for crunch"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put the steps for making perfect hard-boiled eggs in order.",
      "time_limit_seconds": 30,
      "steps": [
        "Place eggs in a single layer in a pot and cover with cold water",
        "Bring the water to a rolling boil over high heat",
        "Turn off the heat, cover the pot, and let sit for 10–12 minutes",
        "Transfer eggs to an ice bath for at least 5 minutes",
        "Peel under cool running water and slice"
      ]
    },
    {
      "type": "practice",
      "prompt": "Pick one protein (chicken, tofu, or eggs) and cook it using the technique described. Take a photo of your perfectly prepped protein!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Batch-cooking protein on Sunday saves time all week. Cooked chicken, tofu, and eggs all keep well in the fridge for 3–4 days, making weekday bowls effortless."
    }
  ]
}
$$::jsonb,
 'Batch-prepping protein on the weekend makes healthy eating during the week almost effortless.',
 true);

-- Lesson 10: Homemade Dressings
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000010', '22222222-2222-2222-2222-222222222222',
 'Homemade Dressings',
 'Whip up three versatile dressings: lemon tahini, honey mustard vinaigrette, and sesame ginger.',
 1, 4, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Three Easy Dressings",
      "body": "Homemade dressings taste infinitely better than bottled and take under five minutes. The basic formula is fat + acid + flavor + sweetener. Lemon Tahini: whisk 3 tablespoons tahini, 2 tablespoons lemon juice, 1 tablespoon olive oil, 1 minced garlic clove, and water to thin — creamy and nutty. Honey Mustard Vinaigrette: whisk 2 tablespoons olive oil, 1 tablespoon apple cider vinegar, 1 tablespoon Dijon mustard, and 1 teaspoon honey — tangy and bright. Sesame Ginger: whisk 2 tablespoons soy sauce, 1 tablespoon rice vinegar, 1 tablespoon sesame oil, 1 teaspoon grated ginger, and 1 teaspoon honey — savory and aromatic. All three store in the fridge for up to a week."
    },
    {
      "type": "quiz",
      "question": "What is the basic formula for any vinaigrette?",
      "options": [
        {"id": "a", "text": "Cream + sugar + vanilla"},
        {"id": "b", "text": "Fat + acid + flavor + sweetener"},
        {"id": "c", "text": "Water + cornstarch + butter"},
        {"id": "d", "text": "Soy sauce + sesame + rice"}
      ],
      "correct_option_id": "b",
      "explanation": "Every dressing follows the formula of fat (oil, tahini) + acid (vinegar, citrus) + flavor (mustard, garlic, herbs) + optional sweetener (honey, maple). Master this and you can invent your own!"
    },
    {
      "type": "matching",
      "instruction": "Match each dressing to its key acid ingredient.",
      "pairs": [
        {"left": "Lemon Tahini", "right": "Fresh lemon juice"},
        {"left": "Honey Mustard Vinaigrette", "right": "Apple cider vinegar"},
        {"left": "Sesame Ginger", "right": "Rice vinegar"},
        {"left": "Classic Italian", "right": "Red wine vinegar"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put the steps for making lemon tahini dressing in order.",
      "time_limit_seconds": 30,
      "steps": [
        "Add 3 tablespoons tahini to a small bowl",
        "Whisk in 2 tablespoons fresh lemon juice and 1 tablespoon olive oil",
        "Add 1 minced garlic clove and a pinch of salt",
        "Whisk in water one tablespoon at a time until desired consistency",
        "Taste and adjust salt and lemon as needed"
      ]
    },
    {
      "type": "practice",
      "prompt": "Make one of the three dressings (lemon tahini, honey mustard vinaigrette, or sesame ginger). Drizzle it on a small salad or veggies and take a photo!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Homemade dressings let you control added sugars and preservatives. Most store-bought dressings contain hidden sugars — making your own is healthier and tastier."
    }
  ]
}
$$::jsonb,
 'Making dressings from scratch means zero hidden sugars, preservatives, or mystery ingredients.',
 true);

-- Lesson 11: Assembling Flavors & Textures
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000011', '22222222-2222-2222-2222-222222222222',
 'Assembling Flavors & Textures',
 'Learn to combine contrasting flavors and textures for bowls that excite every bite.',
 1, 5, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "Contrast Is King",
      "body": "The difference between a boring bowl and an amazing one is contrast. You want to hit multiple textures in every bite: something soft (avocado, rice), something crunchy (toasted nuts, raw cabbage, crispy chickpeas), and something chewy (dried cranberries, roasted sweet potato). Flavor contrast matters too — pair sweet with salty (mango with soy-marinated tofu), rich with bright (creamy tahini with pickled onions), and mild with bold (plain quinoa with spicy harissa). Fresh herbs like cilantro, mint, or basil add a burst of freshness that elevates everything. Think of your bowl as a composed plate where each element has a purpose."
    },
    {
      "type": "quiz",
      "question": "What's the most important principle for making a bowl exciting?",
      "options": [
        {"id": "a", "text": "Use as many ingredients as possible"},
        {"id": "b", "text": "Contrast in textures and flavors"},
        {"id": "c", "text": "Always include cheese"},
        {"id": "d", "text": "Make everything the same temperature"}
      ],
      "correct_option_id": "b",
      "explanation": "Contrast is what keeps your palate engaged. Mixing crunchy with creamy, sweet with salty, and warm with cool creates a bowl that's exciting in every bite."
    },
    {
      "type": "matching",
      "instruction": "Match each texture element to an example ingredient.",
      "pairs": [
        {"left": "Crunchy", "right": "Toasted almonds or crispy shallots"},
        {"left": "Creamy", "right": "Avocado or hummus"},
        {"left": "Chewy", "right": "Roasted sweet potato or dried fruit"},
        {"left": "Fresh", "right": "Cilantro, mint, or raw radish"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Arrange the steps for building a flavor-contrast bowl.",
      "time_limit_seconds": 30,
      "steps": [
        "Start with a warm or room-temperature base (grain or greens)",
        "Add a seasoned protein for savory depth",
        "Layer in both raw and cooked vegetables for texture variety",
        "Add a crunchy topping (nuts, seeds, or crispy element)",
        "Finish with a contrasting dressing and fresh herbs"
      ]
    },
    {
      "type": "practice",
      "prompt": "Build a bowl focusing on contrast: include at least one crunchy, one creamy, and one fresh element. Take a photo and try to identify the contrasts in your bowl!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "Eating a variety of colors in your bowl isn't just visually appealing — different colored vegetables contain different phytonutrients, so a colorful bowl is a nutritious bowl."
    }
  ]
}
$$::jsonb,
 'Eat the rainbow — different colored vegetables provide different vitamins and antioxidants.',
 true);

-- Lesson 12: Meal Prep Your Week
INSERT INTO public.lessons (id, skill_path_id, title, description, unit_number, order_in_unit, xp_reward, duration_minutes, content, wellness_tip, is_free) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-000000000012', '22222222-2222-2222-2222-222222222222',
 'Meal Prep Your Week',
 'Plan and batch-cook five days of healthy bowls in one prep session.',
 1, 6, 15, 4,
$$
{
  "steps": [
    {
      "type": "concept",
      "title": "The Sunday Prep System",
      "body": "Meal prepping bowls for the week saves time, money, and willpower. The strategy is to prep components separately, not full assembled bowls — this keeps things fresh and lets you mix-and-match. On Sunday, cook two grains (e.g., rice and quinoa), prep two proteins (e.g., baked chicken and roasted chickpeas), wash and chop three or four vegetables, and make two dressings. Store each component in separate airtight containers in the fridge. At mealtime, you just combine what sounds good — it takes under two minutes to assemble. Keep dressings separate until serving so greens don't wilt. A 90-minute prep session yields roughly ten meals and dramatically reduces midweek takeout temptation."
    },
    {
      "type": "quiz",
      "question": "Why should you store bowl components separately instead of pre-assembling full bowls?",
      "options": [
        {"id": "a", "text": "It takes up less fridge space"},
        {"id": "b", "text": "Components stay fresher, and you can mix and match daily"},
        {"id": "c", "text": "Pre-assembled bowls are unsafe to refrigerate"},
        {"id": "d", "text": "It makes the food taste more expensive"}
      ],
      "correct_option_id": "b",
      "explanation": "Storing separately keeps ingredients at their best (greens stay crisp, grains don't get soggy) and lets you create variety throughout the week instead of eating the same exact bowl five times."
    },
    {
      "type": "matching",
      "instruction": "Match each prep task to how long it keeps in the fridge.",
      "pairs": [
        {"left": "Cooked grains (rice, quinoa)", "right": "4–5 days in an airtight container"},
        {"left": "Cooked chicken breast", "right": "3–4 days refrigerated"},
        {"left": "Washed and chopped raw vegetables", "right": "5–7 days if stored with a damp towel"},
        {"left": "Homemade vinaigrette", "right": "Up to 1 week in a sealed jar"}
      ]
    },
    {
      "type": "sequence",
      "instruction": "Put the Sunday meal prep steps in the most efficient order.",
      "time_limit_seconds": 30,
      "steps": [
        "Plan your bowl combinations and write a grocery list",
        "Start grains and proteins first (longest cook times)",
        "While those cook, wash, peel, and chop all vegetables",
        "Make dressings while waiting for proteins to finish",
        "Let everything cool, then store in separate airtight containers"
      ]
    },
    {
      "type": "practice",
      "prompt": "Do a mini meal prep: cook one grain, one protein, prep two vegetables, and make one dressing. Store them in separate containers and take a photo of your prepped fridge!",
      "requires_photo": true
    },
    {
      "type": "wellness_tip",
      "tip": "People who meal prep eat more vegetables, spend less money on food, and are less likely to choose fast food. Even prepping just two or three components makes a big difference."
    }
  ]
}
$$::jsonb,
 'Even a small amount of meal prep dramatically increases your chance of eating healthy all week.',
 true);
