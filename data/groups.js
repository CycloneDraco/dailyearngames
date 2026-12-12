/*
  Earnnections puzzles. Each puzzle has 4 groups of 4.
  level 1 = easiest ($) ... level 4 = trickiest ($$$$).
  Every word appears once per puzzle. Red herrings are deliberate.
*/
window.DEG_GROUPS = [
  { id: 1, groups: [
    { level: 1, name: "Taken off your paycheque", words: ["CPP", "EI", "INCOME TAX", "UNION DUES"] },
    { level: 2, name: "Canadian coins", words: ["LOONIE", "TOONIE", "DIME", "NICKEL"] },
    { level: 3, name: "Money slang that’s also food", words: ["BREAD", "DOUGH", "CHEDDAR", "LETTUCE"] },
    { level: 4, name: "___ bank", words: ["PIGGY", "FOOD", "BLOOD", "RIVER"] }
  ]},
  { id: 2, groups: [
    { level: 1, name: "Big Canadian banks", words: ["RBC", "TD", "BMO", "CIBC"] },
    { level: 2, name: "Registered accounts", words: ["TFSA", "RRSP", "FHSA", "RESP"] },
    { level: 3, name: "Things with a bill", words: ["DUCK", "PLATYPUS", "CAP", "TOUCAN"] },
    { level: 4, name: "___ check", words: ["RAIN", "SPELL", "REALITY", "SOUND"] }
  ]},
  { id: 3, groups: [
    { level: 1, name: "Jobs that often earn tips", words: ["SERVER", "BARTENDER", "BARBER", "VALET"] },
    { level: 2, name: "On a pay stub", words: ["GROSS", "NET", "HOURS", "RATE"] },
    { level: 3, name: "Hockey terms", words: ["CHECK", "SAVE", "ASSIST", "BOARDS"] },
    { level: 4, name: "___ line", words: ["BREAD", "PUNCH", "BOTTOM", "DEAD"] }
  ]},
  { id: 4, groups: [
    { level: 1, name: "Gig and delivery apps", words: ["UBER", "DOORDASH", "INSTACART", "LYFT"] },
    { level: 2, name: "Sites for selling your stuff", words: ["ETSY", "DEPOP", "EBAY", "KIJIJI"] },
    { level: 3, name: "Things you can file", words: ["TAXES", "NAILS", "PAPERS", "COMPLAINT"] },
    { level: 4, name: "Things that mature", words: ["GIC", "BOND", "CHEESE", "WINE"] }
  ]},
  { id: 5, groups: [
    { level: 1, name: "Taxes", words: ["GST", "PST", "HST", "EXCISE"] },
    { level: 2, name: "Finance animals", words: ["BULL", "BEAR", "UNICORN", "SHARK"] },
    { level: 3, name: "Poker actions", words: ["FOLD", "CALL", "CHECK", "BET"] },
    { level: 4, name: "Things you can raise", words: ["FLAG", "HAND", "KIDS", "STAKES"] }
  ]},
  { id: 6, groups: [
    { level: 1, name: "Slang for money", words: ["BUCKS", "MOOLAH", "LOOT", "BANDS"] },
    { level: 2, name: "Kinds of shifts", words: ["NIGHT", "SPLIT", "GRAVEYARD", "SWING"] },
    { level: 3, name: "___ pay", words: ["SICK", "HOLIDAY", "OVERTIME", "SEVERANCE"] },
    { level: 4, name: "Things that can bounce", words: ["CHEQUE", "EMAIL", "BALL", "BACK"] }
  ]},
  { id: 7, groups: [
    { level: 1, name: "Skilled trades", words: ["ELECTRICIAN", "PLUMBER", "WELDER", "CARPENTER"] },
    { level: 2, name: "Things you can earn", words: ["RESPECT", "TRUST", "INTEREST", "STRIPES"] },
    { level: 3, name: "On Canadian coins", words: ["LOON", "CARIBOU", "BEAVER", "BLUENOSE"] },
    { level: 4, name: "Hidden “cent”", words: ["DECENT", "ACCENT", "SCENT", "INNOCENT"] }
  ]},
  { id: 8, groups: [
    { level: 1, name: "Ways to pay", words: ["CASH", "DEBIT", "CREDIT", "CHEQUE"] },
    { level: 2, name: "Credit ___", words: ["SCORE", "LIMIT", "UNION", "REPORT"] },
    { level: 3, name: "___ card", words: ["GIFT", "SIM", "WILD", "GREETING"] },
    { level: 4, name: "Things that can be frozen", words: ["ASSETS", "WAGES", "PEAS", "ACCOUNT"] }
  ]},
  { id: 9, groups: [
    { level: 1, name: "Monthly budget lines", words: ["RENT", "GROCERIES", "TRANSIT", "PHONE"] },
    { level: 2, name: "Investments", words: ["STOCKS", "BONDS", "ETFS", "GICS"] },
    { level: 3, name: "___ market", words: ["FLEA", "FARMERS", "BLACK", "SUPER"] },
    { level: 4, name: "Tax ___", words: ["BRACKET", "HAVEN", "BREAK", "SHELTER"] }
  ]},
  { id: 10, groups: [
    { level: 1, name: "On a pay stub", words: ["NET", "YTD", "DEDUCTIONS", "HOURS"] },
    { level: 2, name: "Disgusting", words: ["GROSS", "NASTY", "VILE", "FOUL"] },
    { level: 3, name: "Fishing gear", words: ["ROD", "REEL", "BAIT", "HOOK"] },
    { level: 4, name: "Tennis terms", words: ["ACE", "LOVE", "SERVE", "DEUCE"] }
  ]},
  { id: 11, groups: [
    { level: 1, name: "Job perks", words: ["DENTAL", "VISION", "PENSION", "BONUS"] },
    { level: 2, name: "Things with branches", words: ["TREE", "LIBRARY", "FAMILY", "GOVERNMENT"] },
    { level: 3, name: "___ statement", words: ["BANK", "MISSION", "FASHION", "OPENING"] },
    { level: 4, name: "___ chip", words: ["BLUE", "POKER", "CHOCOLATE", "MICRO"] }
  ]},
  { id: 12, groups: [
    { level: 1, name: "Tax slips and forms", words: ["T4", "T1", "T5", "TD1"] },
    { level: 2, name: "In your wallet", words: ["CASH", "CARDS", "ID", "RECEIPTS"] },
    { level: 3, name: "Cash ___", words: ["COW", "FLOW", "BACK", "REGISTER"] },
    { level: 4, name: "On Canadian banknotes", words: ["DESMOND", "LAURIER", "BORDEN", "KING"] }
  ]},
  { id: 13, groups: [
    { level: 1, name: "Job application", words: ["RESUME", "REFERENCES", "PORTFOLIO", "TRANSCRIPT"] },
    { level: 2, name: "Negotiable in a job offer", words: ["SALARY", "VACATION", "TITLE", "START DATE"] },
    { level: 3, name: "___ letter", words: ["COVER", "NEWS", "CHAIN", "LOVE"] },
    { level: 4, name: "Things with titles", words: ["BOOK", "SONG", "MOVIE", "CHAMP"] }
  ]},
  { id: 14, groups: [
    { level: 1, name: "Canadian bills", words: ["TEN", "TWENTY", "FIFTY", "HUNDRED"] },
    { level: 2, name: "Card games", words: ["POKER", "RUMMY", "EUCHRE", "CRIBBAGE"] },
    { level: 3, name: "High ___", words: ["FIVE", "INTEREST", "SCHOOL", "ROLLER"] },
    { level: 4, name: "Pay___", words: ["ROLL", "DAY", "CHEQUE", "WALL"] }
  ]},
  { id: 15, groups: [
    { level: 1, name: "Money verbs", words: ["SAVE", "SPEND", "EARN", "INVEST"] },
    { level: 2, name: "Where teens often work", words: ["TIMS", "SUBWAY", "WALMART", "CINEPLEX"] },
    { level: 3, name: "___ change", words: ["SPARE", "CLIMATE", "LOOSE", "SEA"] },
    { level: 4, name: "___ interest", words: ["SIMPLE", "COMPOUND", "LOVE", "SELF"] }
  ]},
  { id: 16, groups: [
    { level: 1, name: "Types of leave", words: ["MATERNITY", "PARENTAL", "BEREAVEMENT", "JURY DUTY"] },
    { level: 2, name: "Ways a job ends", words: ["QUIT", "RESIGN", "RETIRE", "LAID OFF"] },
    { level: 3, name: "___ fee", words: ["LATE", "ANNUAL", "SERVICE", "ENTRY"] },
    { level: 4, name: "___note", words: ["BANK", "FOOT", "KEY", "END"] }
  ]},
  { id: 17, groups: [
    { level: 1, name: "How often you get paid", words: ["WEEKLY", "BIWEEKLY", "MONTHLY", "SEMIMONTHLY"] },
    { level: 2, name: "Careful with money", words: ["THRIFTY", "FRUGAL", "STINGY", "TIGHT"] },
    { level: 3, name: "___back", words: ["PIGGY", "CASH", "PAY", "HORSE"] },
    { level: 4, name: "___roll", words: ["BANK", "EGG", "SPRING", "DRUM"] }
  ]},
  { id: 18, groups: [
    { level: 1, name: "On a credit card", words: ["CHIP", "CVV", "EXPIRY", "NUMBER"] },
    { level: 2, name: "Things that expire", words: ["MILK", "PASSPORT", "COUPON", "LICENCE"] },
    { level: 3, name: "___ chip", words: ["POKER", "BLUE", "POTATO", "MICRO"] },
    { level: 4, name: "“Money” in other languages", words: ["DINERO", "ARGENT", "GELD", "SOLDI"] }
  ]},
  { id: 19, groups: [
    { level: 1, name: "Banks and credit unions", words: ["VANCITY", "DESJARDINS", "TANGERINE", "SCOTIABANK"] },
    { level: 2, name: "Citrus fruits", words: ["LIME", "LEMON", "ORANGE", "CLEMENTINE"] },
    { level: 3, name: "Phone companies", words: ["ROGERS", "BELL", "TELUS", "FREEDOM"] },
    { level: 4, name: "Things with rings", words: ["SATURN", "TREE", "ONION", "CIRCUS"] }
  ]},
  { id: 20, groups: [
    { level: 1, name: "On a receipt", words: ["SUBTOTAL", "TAX", "TOTAL", "CHANGE"] },
    { level: 2, name: "Profit", words: ["GAIN", "RETURN", "EARNINGS", "SURPLUS"] },
    { level: 3, name: "Road signs", words: ["STOP", "MERGE", "DETOUR", "YIELD"] },
    { level: 4, name: "Keyboard keys", words: ["SHIFT", "TAB", "ESCAPE", "DELETE"] }
  ]},
  { id: 21, groups: [
    { level: 1, name: "First jobs", words: ["CASHIER", "LIFEGUARD", "BABYSITTER", "BARISTA"] },
    { level: 2, name: "Coffee drinks", words: ["LATTE", "MOCHA", "AMERICANO", "ESPRESSO"] },
    { level: 3, name: "___guard", words: ["COAST", "SHIN", "MOUTH", "VAN"] },
    { level: 4, name: "Things you can tip", words: ["HAT", "SCALES", "COW", "SERVER"] }
  ]},
  { id: 22, groups: [
    { level: 1, name: "Needed to start a job", words: ["SIN", "TD1", "PHOTO ID", "VOID CHEQUE"] },
    { level: 2, name: "Deadly sins", words: ["GREED", "ENVY", "PRIDE", "SLOTH"] },
    { level: 3, name: "Famously slow", words: ["SNAIL", "TURTLE", "GLACIER", "DIAL-UP"] },
    { level: 4, name: "Money ___", words: ["TREE", "ORDER", "CLIP", "BAGS"] }
  ]},
  { id: 23, groups: [
    { level: 1, name: "Post-secondary costs", words: ["TUITION", "TEXTBOOKS", "RESIDENCE", "MEAL PLAN"] },
    { level: 2, name: "Ways to pay for school", words: ["SCHOLARSHIP", "BURSARY", "RESP", "CO-OP"] },
    { level: 3, name: "Student ___", words: ["LOAN", "DISCOUNT", "BODY", "COUNCIL"] },
    { level: 4, name: "___ plan", words: ["PHONE", "FLOOR", "LESSON", "BUSINESS"] }
  ]},
  { id: 24, groups: [
    { level: 1, name: "A pay increase", words: ["RAISE", "BUMP", "BOOST", "INCREASE"] },
    { level: 2, name: "Outdoor activities", words: ["HIKE", "SKI", "SURF", "CAMP"] },
    { level: 3, name: "Fired", words: ["CANNED", "AXED", "SACKED", "LET GO"] },
    { level: 4, name: "___pot", words: ["JACK", "TEA", "CRACK", "HOT"] }
  ]},
  { id: 25, groups: [
    { level: 1, name: "Types of insurance", words: ["HOME", "CAR", "LIFE", "TRAVEL"] },
    { level: 2, name: "Insurance words", words: ["PREMIUM", "DEDUCTIBLE", "CLAIM", "POLICY"] },
    { level: 3, name: "Board games", words: ["MONOPOLY", "CLUE", "RISK", "SORRY"] },
    { level: 4, name: "___ jacket", words: ["DINNER", "STRAIT", "DUST", "BOMBER"] }
  ]},
  { id: 26, groups: [
    { level: 1, name: "Ways to send money", words: ["E-TRANSFER", "WIRE", "CHEQUE", "PAYPAL"] },
    { level: 2, name: "Electrical panel", words: ["FUSE", "OUTLET", "BREAKER", "SWITCH"] },
    { level: 3, name: "___ store", words: ["DOLLAR", "DEPARTMENT", "GROCERY", "THRIFT"] },
    { level: 4, name: "Broke", words: ["SKINT", "STRAPPED", "BANKRUPT", "INSOLVENT"] }
  ]}
];
