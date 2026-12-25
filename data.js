// To add a hormone, copy one block.
// Organ ids: hypothalamus, pituitary, thyroid, heart, liver, pancreas, adrenals, kidneys, ovaries, uterus, testes, muscles
const H = (id, name, bm, source, targets, baseline, low, high, feedback, notes) => ({
  id, name, bm, source, targets, baseline, low, high, feedback, notes
});

const HORMONES = [
  H("insulin", "Insulin", "Insulin", ["pancreas"], ["liver", "muscles"],
    "Blood glucose stays within the normal range.",
    "Cells take up less glucose, so blood glucose rises. Linked to diabetes mellitus.",
    "Glucose uptake and glycogen storage increase. Blood glucose can fall too low (hypoglycaemia).",
    "High blood glucose stimulates insulin release. As glucose falls, release decreases (negative feedback).",
    "Made by beta cells of the islets of Langerhans."),
  H("glucagon", "Glucagon", "Glukagon", ["pancreas"], ["liver"],
    "Helps keep blood glucose up between meals.",
    "The liver releases less glucose, so blood glucose may fall.",
    "The liver breaks down more glycogen into glucose, so blood glucose rises.",
    "Low blood glucose stimulates release. As glucose rises, release decreases.",
    "Made by alpha cells. It works opposite to insulin."),
  H("adh", "ADH", "Hormon antidiuresis", ["hypothalamus", "pituitary"], ["kidneys"],
    "Water balance and blood osmotic pressure are normal.",
    "Less water is reabsorbed. A large volume of dilute urine is produced.",
    "More water is reabsorbed. A small volume of concentrated urine is produced and water may be retained.",
    "Osmoreceptors in the hypothalamus detect blood osmotic pressure and adjust release.",
    "Made in the hypothalamus and released by the posterior pituitary."),
  H("thyroxine", "Thyroxine", "Tiroksina", ["thyroid"], ["heart", "liver", "muscles"],
    "Metabolic rate and growth are normal.",
    "Low metabolic rate, tiredness and weight gain. In children it can impair growth and mental development.",
    "High metabolic rate, weight loss, sweating and a fast heartbeat.",
    "High thyroxine inhibits the hypothalamus and pituitary, reducing TSH.",
    "Iodine is needed to make thyroxine."),
  H("adrenaline", "Adrenaline", "Adrenalina", ["adrenals"], ["heart", "liver", "muscles"],
    "The body is at rest.",
    "The fight-or-flight response is weaker.",
    "Heart rate, blood pressure, breathing and blood glucose increase.",
    "Controlled mainly by nerve signals. Levels fall after the stress passes.",
    "Made by the adrenal medulla. It acts quickly."),
  H("estrogen", "Estrogen", "Estrogen", ["ovaries"], ["uterus", "pituitary"],
    "Changes through the menstrual cycle.",
    "The uterine lining repairs and thickens poorly.",
    "The lining may thicken too much. A natural peak before ovulation triggers the LH surge.",
    "Usually inhibits FSH and LH, but a high peak stimulates the LH surge.",
    "Also develops female secondary sexual characteristics."),
  H("fsh", "FSH", "Hormon perangsang folikel", ["pituitary"], ["ovaries", "testes"],
    "Changes through the menstrual cycle.",
    "Follicles develop poorly. Sperm production may fall.",
    "More follicles may be stimulated, as in some fertility treatments.",
    "Estrogen and progesterone levels feed back to the pituitary.",
    "Stimulates follicle development and supports spermatogenesis."),
  H("lh", "LH", "Hormon peluteinan", ["pituitary"], ["ovaries", "testes"],
    "Changes through the menstrual cycle, with a surge before ovulation.",
    "Ovulation may not occur. Less testosterone is made in males.",
    "A mid-cycle surge is normal and triggers ovulation. Constantly high LH can disrupt the cycle.",
    "The estrogen peak triggers the surge. Progesterone later inhibits LH.",
    "Also stimulates formation of the corpus luteum.")
];

const ORGANS = {
  hypothalamus: ["Hypothalamus", "Hipotalamus"],
  pituitary: ["Pituitary gland", "Kelenjar pituitari"],
  thyroid: ["Thyroid gland", "Kelenjar tiroid"],
  heart: ["Heart and vessels", "Jantung dan salur darah"],
  liver: ["Liver", "Hati"],
  pancreas: ["Pancreas", "Pankreas"],
  adrenals: ["Adrenal glands", "Kelenjar adrenal"],
  kidneys: ["Kidneys", "Ginjal"],
  ovaries: ["Ovaries", "Ovari"],
  uterus: ["Uterus", "Uterus"],
  testes: ["Testes", "Testis"],
  muscles: ["Muscles", "Otot"]
};

const BM_EFFECTS = {
  insulin: ["Menurunkan aras glukosa darah.", "Aras glukosa darah meningkat; dikaitkan dengan diabetes melitus.", "Aras glukosa darah boleh menjadi terlalu rendah."],
  glucagon: ["Menaikkan aras glukosa darah.", "Aras glukosa darah mungkin menurun.", "Hati menukar lebih banyak glikogen kepada glukosa."],
  adh: ["Mengawal penyerapan semula air di ginjal.", "Banyak air kencing yang cair dihasilkan.", "Sedikit air kencing yang pekat dihasilkan."],
  thyroxine: ["Mengawal kadar metabolisme dan pertumbuhan.", "Kadar metabolisme rendah, letih dan berat badan naik.", "Kadar metabolisme tinggi, berat badan turun dan degupan jantung laju."],
  adrenaline: ["Menyediakan badan untuk bertindak dalam kecemasan.", "Gerak balas lawan atau lari menjadi lemah.", "Kadar denyutan jantung, tekanan darah dan glukosa darah meningkat."],
  estrogen: ["Membaiki dan menebalkan endometrium.", "Endometrium kurang menebal.", "Endometrium boleh menebal secara berlebihan."],
  fsh: ["Merangsang perkembangan folikel dan spermatogenesis.", "Folikel kurang berkembang.", "Lebih banyak folikel mungkin dirangsang."],
  lh: ["Merangsang ovulasi dan pembentukan korpus luteum.", "Ovulasi mungkin tidak berlaku.", "Lonjakan pertengahan kitaran adalah normal; aras tinggi berterusan boleh mengganggu kitaran."]
};

const BM_FEEDBACK = {
  insulin: ["Glukosa darah yang tinggi merangsang rembesan insulin. Apabila glukosa menurun, rembesan berkurang (maklum balas negatif).", "Dihasilkan oleh sel beta dalam pulau Langerhans."],
  glucagon: ["Glukosa darah yang rendah merangsang rembesan. Apabila glukosa meningkat, rembesan berkurang.", "Dihasilkan oleh sel alfa. Bertindak berlawanan dengan insulin."],
  adh: ["Osmoreseptor di hipotalamus mengesan tekanan osmosis darah dan melaraskan rembesan.", "Dihasilkan di hipotalamus dan dirembeskan oleh pituitari posterior."],
  thyroxine: ["Tiroksina yang tinggi merencat hipotalamus dan pituitari, lalu mengurangkan TSH.", "Iodin diperlukan untuk menghasilkan tiroksina."],
  adrenaline: ["Dikawal terutamanya oleh isyarat saraf. Aras menurun selepas tekanan berlalu.", "Dihasilkan oleh medula adrenal. Bertindak dengan cepat."],
  estrogen: ["Biasanya merencat FSH dan LH, tetapi aras puncak yang tinggi merangsang lonjakan LH.", "Juga membentuk ciri seks sekunder perempuan."],
  fsh: ["Aras estrogen dan progesteron memberi maklum balas kepada pituitari.", "Merangsang perkembangan folikel dan menyokong spermatogenesis."],
  lh: ["Puncak estrogen mencetuskan lonjakan. Progesteron kemudiannya merencat LH.", "Juga merangsang pembentukan korpus luteum."]
};

const OUTSIDE_EFFECTS = {
  insulin: {
    normal: "Steady energy, calm focus, normal thirst and urination.",
    low: "Frequent thirst, frequent urination, fatigue, slow wound healing.",
    high: "Shakiness, cold sweat, dizziness, pale skin, confusion."
  },
  glucagon: {
    normal: "Stable energy between meals without sudden hunger crashes.",
    low: "Morning weakness, shakiness, lightheadedness when fasting.",
    high: "Elevated blood sugar spikes, dry mouth, restlessness."
  },
  adh: {
    normal: "Balanced skin hydration and normal toilet frequency.",
    low: "Constant thirst, dry lips, pale watery urine very often.",
    high: "Puffy face/ankles, water retention, dark concentrated urine."
  },
  thyroxine: {
    normal: "Warm hands, steady alertness, healthy hair and weight.",
    low: "Puffy face, dry skin, cold intolerance, sluggish posture, weight gain.",
    high: "Sweaty palms, trembling hands, racing pulse, rapid weight loss."
  },
  adrenaline: {
    normal: "Relaxed shoulders, steady breathing, calm eyes.",
    low: "Muted startle reflex, slow reaction to sudden danger.",
    high: "Widened pupils, flared nostrils, clenched posture, sweating & shaking."
  },
  estrogen: {
    normal: "Healthy skin elasticity and predictable cycle symptoms.",
    low: "Hot flashes, night sweats, vaginal dryness, mood dips.",
    high: "Breast tenderness, bloating, heavier menstrual flow."
  },
  fsh: {
    normal: "Normal reproductive development and energy baseline.",
    low: "Delayed puberty signs or reduced fertility indicators.",
    high: "Cycle irregularity or flush episodes during hormonal shifts."
  },
  lh: {
    normal: "Normal mid-cycle readiness and balanced vitality.",
    low: "Absent ovulation signs; lower stamina/virility markers.",
    high: "Mid-cycle cramping/spotting; persistent highs may signal imbalance."
  }
};

const BM_OUTSIDE = {
  insulin: {
    normal: "Tenaga stabil, fokus tenang, dahaga dan kencing normal.",
    low: "Kerap dahaga, kerap kencing, lesu, luka lambat sembuh.",
    high: "Menggeletar, berpeluh sejuk, pening, kulit pucat, keliru."
  },
  glucagon: {
    normal: "Tenaga stabil antara waktu makan tanpa lapar mendadak.",
    low: "Lemah pada waktu pagi, menggeletar, pening bila berpuasa.",
    high: "Lonjakan gula darah, mulut kering, gelisah."
  },
  adh: {
    normal: "Penghidratan kulit seimbang dan kekerapan ke tandas normal.",
    low: "Sentiasa dahaga, bibir kering, air kencing cair sangat kerap.",
    high: "Muka/buku lali sembap, penahanan air, air kencing pekat."
  },
  thyroxine: {
    normal: "Tapak tangan hangat, peka, rambut dan berat sihat.",
    low: "Muka sembap, kulit kering, mudah sejuk, berat naik.",
    high: "Tapak tangan berpeluh, tangan menggigil, nadi laju, berat turun."
  },
  adrenaline: {
    normal: "Bahu relaks, pernafasan tenang, mata normal.",
    low: "Refleks terkejut lemah, tindak balas kecemasan perlahan.",
    high: "Anak mata membesar, postur tegang, berpeluh & menggigil."
  },
  estrogen: {
    normal: "Keanjalan kulit baik dan kitaran stabil.",
    low: "Rasa panas tiba-tiba (hot flashes), berpeluh malam, kulit kering.",
    high: "Payudara sensitif, kembung, haid lebih banyak."
  },
  fsh: {
    normal: "Perkembangan reproduktif dan tenaga normal.",
    low: "Tanda akil baligh lewat atau kesuburan menurun.",
    high: "Kitaran tidak teratur atau rasa panas seketika."
  },
  lh: {
    normal: "Kesiapsiagaan pertengahan kitaran normal.",
    low: "Tiada tanda ovulasi; stamina menurun.",
    high: "Sakit ringan pertengahan kitaran; aras tinggi berterusan perlu disemak."
  }
};
