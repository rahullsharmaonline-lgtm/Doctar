/**
 * Mock blog data — used while WordPress API is not connected.
 * Shape matches WordPressPost from src/lib/wordpress.ts so all existing
 * UI components (BlogList, Post) work without any changes.
 *
 * To switch back to live WordPress data simply remove the mock flag
 * in usePosts.ts / usePost.ts and restore the real fetch calls.
 */

export type MockPost = {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: { source_url: string; alt_text: string }[];
  };
};

export const mockPosts: MockPost[] = [
  {
    id: 1,
    slug: "understanding-heart-health",
    date: "2026-03-10T08:00:00",
    title: { rendered: "Understanding Heart Health: A Complete Guide" },
    excerpt: {
      rendered:
        "<p>Heart disease is the leading cause of death worldwide. Learn how to keep your heart healthy with evidence-based lifestyle changes.</p>",
    },
    content: {
      rendered: `
        <p>Heart disease remains the number one killer globally, but the good news is that many risk factors are within your control.</p>
        <h2>Risk Factors</h2>
        <ul>
          <li>High blood pressure (hypertension)</li>
          <li>High LDL cholesterol</li>
          <li>Smoking</li>
          <li>Physical inactivity</li>
          <li>Obesity</li>
          <li>Type 2 diabetes</li>
        </ul>
        <h2>Lifestyle Changes That Work</h2>
        <p>Regular aerobic exercise — even a 30-minute brisk walk 5 days a week — can reduce your cardiovascular risk by up to 35%. Pair that with a Mediterranean-style diet rich in olive oil, whole grains, legumes, and fish, and you dramatically lower inflammation markers.</p>
        <h2>Know Your Numbers</h2>
        <p>Get your blood pressure, fasting glucose, and lipid panel checked annually. Early detection lets you intervene before damage accumulates.</p>
      `,
    },
    _embedded: {
      "wp:featuredmedia": [
        {
          source_url:
            "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=800&q=80",
          alt_text: "Heart health illustration",
        },
      ],
    },
  },
  {
    id: 2,
    slug: "mental-health-self-care-guide",
    date: "2026-03-12T09:00:00",
    title: { rendered: "Mental Health Self-Care: 10 Daily Habits That Actually Help" },
    excerpt: {
      rendered:
        "<p>Small, consistent daily habits can make a tremendous difference to your mental wellbeing. Here are 10 science-backed practices to start today.</p>",
    },
    content: {
      rendered: `
        <p>Mental health is not a destination — it is a daily practice. Research consistently shows that tiny, repeatable habits outperform occasional grand gestures.</p>
        <h2>1. Morning Sunlight (5–10 min)</h2>
        <p>Natural light in the morning resets your circadian rhythm and boosts serotonin production, improving mood and sleep quality.</p>
        <h2>2. Journaling</h2>
        <p>Three pages of free writing each morning — popularised as "Morning Pages" — clears mental clutter and surfaces unconscious worries before they pile up.</p>
        <h2>3. Limit Doom Scrolling</h2>
        <p>Set app timers on news and social media. Studies show that passive consumption of negative news spikes cortisol for hours afterward.</p>
        <h2>4. Move Your Body</h2>
        <p>Even a 10-minute walk raises BDNF (brain-derived neurotrophic factor), essentially fertiliser for brain cells.</p>
        <h2>5. Sleep Hygiene</h2>
        <p>Consistent sleep and wake times — even on weekends — stabilise mood more reliably than sleep duration alone.</p>
      `,
    },
    _embedded: {
      "wp:featuredmedia": [
        {
          source_url:
            "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80",
          alt_text: "Person meditating outdoors",
        },
      ],
    },
  },
  {
    id: 3,
    slug: "type-2-diabetes-prevention",
    date: "2026-03-14T10:00:00",
    title: { rendered: "Type 2 Diabetes Prevention: What the Latest Research Says" },
    excerpt: {
      rendered:
        "<p>More than 90% of type 2 diabetes cases are preventable. Discover the most effective strategies backed by large clinical trials.</p>",
    },
    content: {
      rendered: `
        <p>The Diabetes Prevention Program (DPP) — a landmark US trial — showed that lifestyle intervention reduced the incidence of type 2 diabetes by 58% in high-risk adults, outperforming metformin.</p>
        <h2>Key Interventions</h2>
        <h3>Dietary Changes</h3>
        <p>Reducing refined carbohydrates and added sugars, increasing fibre, and choosing unsaturated fats over saturated fats all improve insulin sensitivity.</p>
        <h3>Exercise</h3>
        <p>150 minutes per week of moderate-intensity exercise is the therapeutic target. Resistance training is equally important as it increases muscle glucose uptake.</p>
        <h3>Weight Loss</h3>
        <p>Even a 5–7% reduction in body weight significantly lowers fasting glucose and HbA1c in pre-diabetic individuals.</p>
        <h2>Monitoring</h2>
        <p>Ask your doctor for an HbA1c test. Values between 5.7–6.4% indicate pre-diabetes — the ideal intervention window.</p>
      `,
    },
    _embedded: {
      "wp:featuredmedia": [
        {
          source_url:
            "https://images.unsplash.com/photo-1542736667-069246bdbc6d?w=800&q=80",
          alt_text: "Healthy food bowl",
        },
      ],
    },
  },
  {
    id: 4,
    slug: "sleep-science-better-rest",
    date: "2026-03-15T07:30:00",
    title: { rendered: "Sleep Science: How to Get Better Rest Every Night" },
    excerpt: {
      rendered:
        "<p>Sleep deprivation costs the US economy $411 billion annually. Here is what science says about sleeping smarter, not just longer.</p>",
    },
    content: {
      rendered: `
        <p>We now know that sleep is an active biological process — not simply the absence of wakefulness. During deep sleep your brain flushes out metabolic waste products through the glymphatic system, including amyloid-beta plaques linked to Alzheimer's disease.</p>
        <h2>The 4 Stages of Sleep</h2>
        <p>A full sleep cycle lasts ~90 minutes and includes light sleep (N1–N2), deep slow-wave sleep (N3), and REM sleep. Most deep sleep occurs in the first half of the night; most REM in the second half.</p>
        <h2>Temperature Is Critical</h2>
        <p>Core body temperature must drop ~1°C to initiate sleep. Keep your bedroom at 65–68°F (18–20°C) for optimal sleep architecture.</p>
        <h2>Blue Light and Melatonin</h2>
        <p>Blue-wavelength light from screens suppresses melatonin secretion. Use Night Mode on devices and avoid screens 60 minutes before bed.</p>
        <h2>Caffeine Half-Life</h2>
        <p>Caffeine has a half-life of 5–7 hours. A 3 PM coffee means 50% of the caffeine is still circulating at 9 PM. Cut off by 1–2 PM if you struggle to fall asleep.</p>
      `,
    },
  },
  {
    id: 5,
    slug: "gut-health-microbiome-guide",
    date: "2026-03-17T11:00:00",
    title: { rendered: "Gut Health 101: Your Microbiome and Why It Matters" },
    excerpt: {
      rendered:
        "<p>The trillions of bacteria in your gut influence everything from immunity to mood. Here is what you can do to keep them thriving.</p>",
    },
    content: {
      rendered: `
        <p>Your gut microbiome — roughly 100 trillion microorganisms — is now considered a virtual organ. It synthesises vitamins, trains immune cells, and even produces 90% of your body's serotonin.</p>
        <h2>Signs of an Unhealthy Gut</h2>
        <ul>
          <li>Frequent bloating or gas</li>
          <li>Irregular bowel movements</li>
          <li>Food intolerances</li>
          <li>Fatigue and brain fog</li>
          <li>Frequent illness</li>
        </ul>
        <h2>How to Improve Gut Health</h2>
        <h3>Eat More Fibre</h3>
        <p>Prebiotic fibres (inulin, FOS) from garlic, onions, leeks, and asparagus feed beneficial Lactobacillus and Bifidobacterium species.</p>
        <h3>Include Fermented Foods</h3>
        <p>Yoghurt, kefir, sauerkraut, and kimchi introduce live bacteria. A 2021 Stanford study showed fermented foods increased microbiome diversity more effectively than a high-fibre diet alone.</p>
        <h3>Minimise Ultra-Processed Foods</h3>
        <p>Emulsifiers such as carboxymethylcellulose and polysorbate-80 disrupt the mucus layer lining the gut, triggering inflammation.</p>
      `,
    },
    _embedded: {
      "wp:featuredmedia": [
        {
          source_url:
            "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80",
          alt_text: "Healthy vegetables and fermented foods",
        },
      ],
    },
  },
  {
    id: 6,
    slug: "managing-chronic-pain",
    date: "2026-03-19T08:00:00",
    title: { rendered: "Managing Chronic Pain: Beyond Painkillers" },
    excerpt: {
      rendered:
        "<p>Chronic pain affects 1 in 5 adults. A multidisciplinary approach combining physical, psychological, and lifestyle strategies often works better than medication alone.</p>",
    },
    content: {
      rendered: `
        <p>Chronic pain — defined as pain lasting more than 3 months — involves complex changes in the central nervous system, not just tissue damage. This is why purely pharmaceutical approaches often fall short.</p>
        <h2>Pain Neurscience Education (PNE)</h2>
        <p>Simply understanding that chronic pain involves an oversensitised nervous system — not necessarily ongoing damage — measurably reduces pain intensity and catastrophising in clinical studies.</p>
        <h2>Physical Therapy</h2>
        <p>Graded motor imagery, progressive loading exercises, and manual therapy retrain the nervous system and restore function without aggravating symptoms.</p>
        <h2>Cognitive Behavioural Therapy (CBT)</h2>
        <p>CBT for chronic pain has strong evidence, particularly for reducing fear-avoidance behaviours that worsen functional disability.</p>
        <h2>Sleep and Diet</h2>
        <p>Poor sleep amplifies pain perception by up to 25%. Anti-inflammatory diets (Mediterranean, whole-food plant-based) reduce inflammatory mediators that sensitise nociceptors.</p>
      `,
    },
  },
  {
    id: 7,
    slug: "skin-health-nutrition-connection",
    date: "2026-03-21T09:00:00",
    title: { rendered: "The Skin–Nutrition Connection: What You Eat Shows on Your Face" },
    excerpt: {
      rendered:
        "<p>Your skin is a direct reflection of your nutritional status. Find out which nutrients matter most for clear, healthy, resilient skin.</p>",
    },
    content: {
      rendered: `
        <p>Dermatologists increasingly recognise that skin conditions from acne to eczema have strong dietary components. The gut-skin axis — the bidirectional link between gut microbiome health and skin inflammation — is an active area of research.</p>
        <h2>Key Nutrients for Skin Health</h2>
        <h3>Vitamin C</h3>
        <p>Essential for collagen synthesis. Deficiency causes impaired wound healing. Citrus, bell peppers, and strawberries are excellent sources.</p>
        <h3>Zinc</h3>
        <p>Regulates sebum production and has anti-inflammatory effects. Particularly relevant in acne: zinc supplementation performs comparably to low-dose tetracycline in some trials.</p>
        <h3>Omega-3 Fatty Acids</h3>
        <p>EPA and DHA from oily fish reduce leukotriene B4, a potent mediator of skin inflammation in conditions like psoriasis and eczema.</p>
        <h3>Vitamin D</h3>
        <p>Plays a role in skin barrier function and immune modulation. Deficiency is common and linked to worsening atopic dermatitis.</p>
        <h2>Foods to Limit</h2>
        <p>High-glycaemic foods spike insulin and IGF-1, increasing androgen-driven sebum production — a key driver of acne. Dairy (especially skim milk) may also exacerbate acne in susceptible individuals.</p>
      `,
    },
    _embedded: {
      "wp:featuredmedia": [
        {
          source_url:
            "https://images.unsplash.com/photo-1519999482648-25049ddd37b1?w=800&q=80",
          alt_text: "Person with healthy glowing skin",
        },
      ],
    },
  },
  {
    id: 8,
    slug: "exercise-mental-health-benefits",
    date: "2026-03-22T10:00:00",
    title: { rendered: "Exercise as Medicine: How Physical Activity Transforms Mental Health" },
    excerpt: {
      rendered:
        "<p>A 2023 meta-analysis of 97 reviews found that exercise is 1.5× more effective than antidepressants or CBT for reducing depression symptoms. Here is the science behind why.</p>",
    },
    content: {
      rendered: `
        <p>The largest analysis of exercise and mental health to date — published in the British Journal of Sports Medicine in 2023 — pooled data from 1,039 trials and found exercise to be highly effective for depression, anxiety, and psychological distress, often exceeding pharmaceutical options.</p>
        <h2>Biological Mechanisms</h2>
        <h3>Neurogenesis</h3>
        <p>Aerobic exercise increases hippocampal neurogenesis (the growth of new brain cells) via elevation of BDNF. The hippocampus is consistently smaller in people with depression.</p>
        <h3>Endorphins and Endocannabinoids</h3>
        <p>The "runner's high" is now attributed more to endocannabinoids (anandamide) than endorphins, which cannot readily cross the blood-brain barrier.</p>
        <h3>HPA Axis Regulation</h3>
        <p>Regular exercise down-regulates the stress response system, reducing baseline cortisol and improving stress resilience over time.</p>
        <h2>Practical Recommendations</h2>
        <p>The dose-response curve shows benefits begin at just 10–20 minutes per session. Intensity matters: vigorous exercise shows faster antidepressant effects than light activity, but any movement is beneficial. Group exercise adds social connection — itself a potent mental health factor.</p>
      `,
    },
    _embedded: {
      "wp:featuredmedia": [
        {
          source_url:
            "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80",
          alt_text: "Person running outdoors",
        },
      ],
    },
  },
];
